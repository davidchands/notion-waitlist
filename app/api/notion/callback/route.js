import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// User-facing failures redirect back to the connect screen with a friendly
// message instead of showing a raw JSON error page. The OAuth cookies are
// always cleared here since the flow is over (success or failure).
function redirectWithError(origin, message) {
  const redirectUrl = new URL(
    `/workspace/connect?notion_error=${encodeURIComponent(message)}`,
    origin,
  );
  const clearCookieOptions = {
    httpOnly: true,
    secure: origin.startsWith("https://"),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  };
  const res = NextResponse.redirect(redirectUrl);
  res.cookies.set("notion_oauth_state", "", clearCookieOptions);
  res.cookies.set("notion_oauth_user", "", clearCookieOptions);
  return res;
}

export async function GET(request) {
  const url = new URL(request.url);
  const origin = url.origin;

  try {
    // 0) Notion sends `error=access_denied` (no code) if the user declines
    // or cancels the consent screen.
    const oauthError = url.searchParams.get("error");
    if (oauthError) {
      console.error("[notion-callback] Notion returned an OAuth error", {
        oauthError,
      });
      const message =
        oauthError === "access_denied"
          ? "You'll need to approve access to connect your Notion workspace. Please try again and select a page or database to share."
          : "Notion couldn't complete the connection. Please try again.";
      return redirectWithError(origin, message);
    }

    // 1) Extract code from Notion redirect.
    const code = url.searchParams.get("code");
    if (!code) {
      console.error("[notion-callback] Missing code", {
        query: Object.fromEntries(url.searchParams.entries()),
      });
      return redirectWithError(
        origin,
        "Notion didn't return an authorization code. Please try connecting again.",
      );
    }

    // 1b) Validate state (CSRF protection).
    const returnedState = url.searchParams.get("state");
    const expectedState = request.cookies.get("notion_oauth_state")?.value;
    if (!returnedState || !expectedState || returnedState !== expectedState) {
      console.error("[notion-callback] Invalid state", {
        returnedState,
        hasExpectedState: !!expectedState,
      });
      return redirectWithError(
        origin,
        "Your Notion connection attempt expired or is no longer valid. Please try connecting again.",
      );
    }

    const clientId = process.env.NOTION_CLIENT_ID;
    const clientSecret = process.env.NOTION_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      console.error("[notion-callback] Missing env vars", {
        hasClientId: !!clientId,
        hasClientSecret: !!clientSecret,
      });
      return redirectWithError(
        origin,
        "Notion connection is temporarily unavailable. Please try again shortly.",
      );
    }

    const redirectUri = `${origin}/api/notion/callback`;

    // 2) Exchange code for access token (server-side only).
    const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    const tokenRes = await fetch("https://api.notion.com/v1/oauth/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
      }),
      signal: controller.signal,
    }).finally(() => clearTimeout(timeout));

    const tokenJson = await tokenRes.json().catch(() => null);
    if (!tokenRes.ok) {
      console.error("[notion-callback] Token exchange failed", {
        status: tokenRes.status,
        body: tokenJson,
      });
      return redirectWithError(
        origin,
        "Notion couldn't verify your authorization. Please try connecting again.",
      );
    }

    // 3) Extract token + workspace id (if present in response).
    const accessToken = tokenJson?.access_token;
    const workspaceId =
      tokenJson?.workspace_id ?? tokenJson?.workspace?.id ?? null;

    if (!accessToken) {
      console.error("[notion-callback] Missing access_token", tokenJson);
      return redirectWithError(
        origin,
        "Notion didn't return access for your workspace. Please try connecting again.",
      );
    }

    // 4) Get current Supabase user.
    // The session cookie might be absent after the cross-domain redirect on some
    // browsers, so we fall back to the user ID stored in `notion_oauth_user`
    // which was set by /api/notion/auth immediately before the OAuth redirect.
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    let userId = userData?.user?.id ?? null;

    if (!userId) {
      userId = request.cookies.get("notion_oauth_user")?.value ?? null;
      if (userId) {
        console.log("[notion-callback] session cookie absent; using notion_oauth_user cookie for user", userId);
      }
    }

    if (!userId) {
      console.error("[notion-callback] Could not identify user — session and fallback cookie both missing");
      const loginUrl = new URL(
        `/login?error=${encodeURIComponent(
          "Your session expired during the Notion connection. Please log in and try again.",
        )}`,
        origin,
      );
      const clearCookieOptions = {
        httpOnly: true,
        secure: origin.startsWith("https://"),
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      };
      const res = NextResponse.redirect(loginUrl);
      res.cookies.set("notion_oauth_state", "", clearCookieOptions);
      res.cookies.set("notion_oauth_user", "", clearCookieOptions);
      return res;
    }

    // 5) Attempt to determine the connected database.
    // Notion OAuth does not directly return database_id; instead we infer it by listing
    // accessible databases. If exactly one database is accessible, we treat it as the
    // selected one and store its database_id.
    const notionVersion = "2022-06-28";
    const searchRes = await fetch("https://api.notion.com/v1/search", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Notion-Version": notionVersion,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        filter: { property: "object", value: "database" },
        page_size: 20,
      }),
    });

    const searchJson = await searchRes.json().catch(() => null);
    let databaseId = null;
    let notionError = null;

    if (!searchRes.ok) {
      console.error("[notion-callback] Failed listing databases", {
        status: searchRes.status,
        body: searchJson,
      });
      notionError = "Please select a database to continue";
    } else {
      const results = Array.isArray(searchJson?.results)
        ? searchJson.results
        : [];
      const databases = results.filter((r) => r.object === "database");
      if (databases.length === 1) {
        databaseId = databases[0]?.id ?? null;
      } else {
        notionError = "Please select a database to continue";
      }
    }

    // 6) Upsert integration (one token per user).
    // Use the admin client so this write succeeds even if the session cookie
    // is absent on the callback request (some browsers drop cookies on redirect).
    let adminClient;
    try {
      adminClient = createAdminClient();
    } catch {
      // If service role key is not set, fall back to the user-scoped client.
      adminClient = supabase;
    }

    const { error: upsertError } = await adminClient
      .from("integrations")
      .upsert(
        {
          user_id: userId,
          provider: "notion",
          access_token: accessToken,
          workspace_id: workspaceId,
          database_id: databaseId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,provider" },
      );

    if (upsertError) {
      console.error("[notion-callback] Failed saving integration", upsertError);
      return redirectWithError(
        origin,
        "We couldn't save your Notion connection. Please try again.",
      );
    }

    // 7) Redirect back to workspace.
    const redirectUrl = notionError
      ? new URL(
          `/workspace?notion_error=${encodeURIComponent(notionError)}`,
          url.origin,
        )
      : new URL("/workspace", url.origin);

    const clearCookieOptions = {
      httpOnly: true,
      secure: origin.startsWith("https://"),
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    };

    const res = NextResponse.redirect(redirectUrl);
    res.cookies.set("notion_oauth_state", "", clearCookieOptions);
    res.cookies.set("notion_oauth_user", "", clearCookieOptions);
    return res;
  } catch (err) {
    console.error("[notion-callback] Unexpected error", err);
    return redirectWithError(
      origin,
      "Something went wrong completing the Notion connection. Please try again.",
    );
  }
}
