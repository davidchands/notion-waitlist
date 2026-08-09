import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const clientId = process.env.NOTION_CLIENT_ID;
    const origin = new URL(request.url).origin;

    if (!clientId) {
      console.error("[notion-auth] Missing NOTION_CLIENT_ID");
      return NextResponse.json(
        { error: "Server misconfigured: missing NOTION_CLIENT_ID" },
        { status: 500 },
      );
    }

    // Require a logged-in Supabase user before starting OAuth.
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;
    if (!userId) {
      return NextResponse.redirect(new URL("/login", origin));
    }

    // Build redirect URI that Notion will send the user back to after approval.
    const redirectUri = `${origin}/api/notion/callback`;

    // CSRF protection: store state in an httpOnly cookie and validate on callback.
    const state = crypto.randomUUID();

    // Build Notion OAuth authorize URL.
    const authorizeUrl = new URL("https://api.notion.com/v1/oauth/authorize");
    authorizeUrl.searchParams.set("client_id", clientId);
    authorizeUrl.searchParams.set("response_type", "code");
    authorizeUrl.searchParams.set("owner", "user");
    authorizeUrl.searchParams.set("redirect_uri", redirectUri);
    authorizeUrl.searchParams.set("state", state);

    const cookieOptions = {
      httpOnly: true,
      secure: origin.startsWith("https://"),
      sameSite: "lax",
      path: "/",
      // Generous window: first-time users often need to log into Notion
      // itself (sometimes via a magic-link email) before they ever reach
      // the consent screen, which can easily take longer than a few minutes.
      maxAge: 30 * 60, // 30 minutes
    };

    const res = NextResponse.redirect(authorizeUrl.toString());
    res.cookies.set("notion_oauth_state", state, cookieOptions);
    // Store the initiating user's ID so the callback can identify the user
    // even if the Supabase session cookie is dropped during the OAuth redirect.
    res.cookies.set("notion_oauth_user", userId, cookieOptions);
    return res;
  } catch (err) {
    console.error("[notion-auth] Unexpected error", err);
    return NextResponse.json(
      { error: "Unexpected error starting Notion OAuth" },
      { status: 500 },
    );
  }
}

