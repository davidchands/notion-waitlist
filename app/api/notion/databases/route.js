import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonError(message, status = 400, extra = {}) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

// Lists every database the connected Notion integration can currently see,
// so the user can pick which one to sync submissions to.
export async function GET() {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData?.user) {
    return jsonError("Not authenticated", 401);
  }

  const userId = userData.user.id;

  const { data: integration, error: integrationError } = await supabase
    .from("integrations")
    .select("access_token")
    .eq("user_id", userId)
    .eq("provider", "notion")
    .maybeSingle();

  if (integrationError) {
    console.error("[notion-databases] Integration lookup failed", integrationError);
    return jsonError("Failed to load integration", 500);
  }

  if (!integration?.access_token) {
    return jsonError("Notion not connected", 400);
  }

  const notionVersion = "2022-06-28";
  const searchRes = await fetch("https://api.notion.com/v1/search", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${integration.access_token}`,
      "Notion-Version": notionVersion,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      filter: { property: "object", value: "database" },
      page_size: 100,
    }),
  });

  const searchJson = await searchRes.json().catch(() => null);
  if (!searchRes.ok) {
    console.error("[notion-databases] Failed listing databases", {
      status: searchRes.status,
      body: searchJson,
    });
    return jsonError("Failed to list Notion databases", 502);
  }

  const results = Array.isArray(searchJson?.results) ? searchJson.results : [];
  const databases = results
    .filter((r) => r.object === "database")
    .map((db) => ({
      id: db.id,
      title:
        (db?.title && db.title[0] && db.title[0].plain_text) ||
        "Untitled database",
    }));

  return NextResponse.json({ databases }, { status: 200 });
}
