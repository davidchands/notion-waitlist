import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonError(message, status = 400, extra = {}) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export async function GET() {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData?.user) {
    return jsonError("Not authenticated", 401);
  }

  const userId = userData.user.id;

  const { data: integration, error: integrationError } = await supabase
    .from("integrations")
    .select("access_token, database_id")
    .eq("user_id", userId)
    .eq("provider", "notion")
    .maybeSingle();

  if (integrationError) {
    console.error(
      "[notion-database] Integration lookup failed",
      integrationError,
    );
    return jsonError("Failed to load integration", 500);
  }

  if (!integration?.access_token) {
    return jsonError("Notion not connected", 400);
  }

  if (!integration?.database_id) {
    return jsonError("Please select a database to continue", 400);
  }

  const notionVersion = "2022-06-28";
  const res = await fetch(
    `https://api.notion.com/v1/databases/${integration.database_id}`,
    {
      headers: {
        Authorization: `Bearer ${integration.access_token}`,
        "Notion-Version": notionVersion,
      },
    },
  );

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    console.error("[notion-database] Failed to fetch database", {
      status: res.status,
      body: json,
    });
    return jsonError("Failed to fetch Notion database", 502);
  }

  const properties = json?.properties ?? {};

  return NextResponse.json(
    {
      id: json?.id,
      title:
        (json?.title && json.title[0] && json.title[0].plain_text) ||
        "Untitled database",
      properties,
    },
    { status: 200 },
  );
}

// Save which database (out of the connected workspace) the user picked.
export async function POST(request) {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData?.user) {
    return jsonError("Not authenticated", 401);
  }

  const userId = userData.user.id;

  const body = await request.json().catch(() => ({}));
  const databaseId = String(body?.databaseId ?? "").trim();
  if (!databaseId) {
    return jsonError("Missing databaseId", 400);
  }

  const { data: integration, error: integrationError } = await supabase
    .from("integrations")
    .select("access_token")
    .eq("user_id", userId)
    .eq("provider", "notion")
    .maybeSingle();

  if (integrationError) {
    console.error(
      "[notion-database] Integration lookup failed",
      integrationError,
    );
    return jsonError("Failed to load integration", 500);
  }

  if (!integration?.access_token) {
    return jsonError("Notion not connected", 400);
  }

  // Verify the chosen database is actually accessible with this token before saving it.
  const notionVersion = "2022-06-28";
  const verifyRes = await fetch(
    `https://api.notion.com/v1/databases/${databaseId}`,
    {
      headers: {
        Authorization: `Bearer ${integration.access_token}`,
        "Notion-Version": notionVersion,
      },
    },
  );

  if (!verifyRes.ok) {
    const verifyJson = await verifyRes.json().catch(() => null);
    console.error("[notion-database] Failed verifying chosen database", {
      status: verifyRes.status,
      body: verifyJson,
    });
    return jsonError("Could not access that database. Please try again.", 400);
  }

  const { error: updateError } = await supabase
    .from("integrations")
    .update({ database_id: databaseId, updated_at: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("provider", "notion");

  if (updateError) {
    console.error("[notion-database] Failed saving chosen database", updateError);
    return jsonError("Failed to save database selection", 500);
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
