import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function normalizeEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

function isValidEmail(email) {
  // Simple validation: enough for waitlist capture without rejecting valid-but-weird emails.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const formId = body?.formId;
    const email = normalizeEmail(body?.email);

    if (!formId) {
      return NextResponse.json({ error: "Missing formId" }, { status: 400 });
    }

    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    const supabase = await createClient();

    // Ensure the form exists and is published.
    const { data: form, error: formErr } = await supabase
      .from("forms")
      .select("id, is_published, user_id")
      .eq("id", formId)
      .maybeSingle();

    if (formErr) {
      console.error("[submit] form lookup failed", formErr);
      return NextResponse.json({ error: "Failed to validate form" }, { status: 500 });
    }

    if (!form?.id || !form?.is_published) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 });
    }

    // 1) Insert submission first to enforce (form_id, email) uniqueness
    // (avoids needing select permissions under RLS).
    const { data: inserted, error: insertErr } = await supabase
      .from("submissions")
      .insert({
        form_id: formId,
        email,
      })
      .select("id")
      .maybeSingle();

    if (insertErr) {
      const msg = String(insertErr?.message ?? "").toLowerCase();
      const looksLikeUniqueViolation =
        msg.includes("unique") || msg.includes("duplicate");

      if (looksLikeUniqueViolation) {
        return NextResponse.json(
          { ok: true, alreadySubscribed: true },
          { status: 200 },
        );
      }

      console.error("[submit] insert failed", insertErr);
      return NextResponse.json({ error: "Failed to submit" }, { status: 500 });
    }

    // 2) Create the Notion page in the creator's connected database.
    const notionVersion = "2022-06-28";
    const { data: integration, error: integrationErr } = await supabase
      .from("integrations")
      .select("access_token, database_id")
      .eq("user_id", form.user_id)
      .eq("provider", "notion")
      .maybeSingle();

    if (integrationErr) {
      console.error("[submit] integration lookup failed", integrationErr);
      return NextResponse.json(
        { error: "Failed to load Notion integration" },
        { status: 500 },
      );
    }

    if (!integration?.access_token || !integration?.database_id) {
      return NextResponse.json(
        { error: "Notion not connected for this form" },
        { status: 400 },
      );
    }

    const notionDbRes = await fetch(
      `https://api.notion.com/v1/databases/${integration.database_id}`,
      {
        headers: {
          Authorization: `Bearer ${integration.access_token}`,
          "Notion-Version": notionVersion,
        },
      },
    );

    const notionDbJson = await notionDbRes.json().catch(() => null);
    if (!notionDbRes.ok || !notionDbJson?.properties) {
      console.error("[submit] failed to fetch notion db", {
        status: notionDbRes.status,
        body: notionDbJson,
      });
      return NextResponse.json(
        { error: "Failed to load Notion form fields", details: notionDbJson },
        { status: 502 },
      );
    }

    const properties = notionDbJson.properties;
    const propertyEntries = Object.entries(properties);

    const titleProp = propertyEntries.find(([, p]) => p?.type === "title");
    const emailProp = propertyEntries.find(([, p]) => p?.type === "email");

    if (!titleProp || !emailProp) {
      return NextResponse.json(
        { error: "Notion database must have a Title and Email property" },
        { status: 400 },
      );
    }

    const [titlePropName] = titleProp;
    const [emailPropName] = emailProp;

    const createRes = await fetch("https://api.notion.com/v1/pages", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${integration.access_token}`,
        "Notion-Version": notionVersion,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        parent: { database_id: integration.database_id },
        properties: {
          [titlePropName]: {
            title: [{ type: "text", text: { content: email } }],
          },
          [emailPropName]: {
            email,
          },
        },
      }),
    });

    const createJson = await createRes.json().catch(() => null);
    if (!createRes.ok) {
      console.error("[submit] Notion create page failed", {
        status: createRes.status,
        body: createJson,
      });
      return NextResponse.json(
        { error: "Failed to submit to Notion", details: createJson },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true, pageId: createJson?.id }, { status: 200 });
  } catch (err) {
    console.error("[submit] Unexpected error", err);
    return NextResponse.json({ error: "Failed to submit" }, { status: 500 });
  }
}

