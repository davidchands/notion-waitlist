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
    const values = body?.values && typeof body.values === "object" ? body.values : {};

    if (!formId) {
      return NextResponse.json({ error: "Missing formId" }, { status: 400 });
    }

    const supabase = await createClient();

    // Ensure the form exists and is published.
    const { data: form, error: formErr } = await supabase
      .from("forms")
      .select("id, is_published, user_id, database_id, form_config")
      .eq("id", formId)
      .maybeSingle();

    if (formErr) {
      console.error("[submit] form lookup failed", formErr);
      return NextResponse.json({ error: "Failed to validate form" }, { status: 500 });
    }

    if (!form?.id || !form?.is_published) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 });
    }

    let configuredFields = Array.isArray(form?.form_config?.fields)
      ? form.form_config.fields
      : [];

    // 1) Load Notion integration for this form.
    const notionVersion = "2022-06-28";
    let { data: integration, error: integrationErr } = await supabase
      .from("integrations")
      .select("access_token, database_id")
      .eq("user_id", form.user_id)
      .eq("provider", "notion")
      .eq("database_id", form.database_id)
      .maybeSingle();

    if (integrationErr) {
      console.error("[submit] integration lookup failed", integrationErr);
      return NextResponse.json(
        { error: "Failed to load Notion integration" },
        { status: 500 },
      );
    }

    if (!integration?.access_token || !integration?.database_id) {
      // Backward compatibility: older published forms may not have `database_id` saved.
      const fallback = await supabase
        .from("integrations")
        .select("access_token, database_id")
        .eq("user_id", form.user_id)
        .eq("provider", "notion")
        .maybeSingle();
      integration = fallback.data ?? null;
    }
    if (!integration?.access_token || !integration?.database_id) {
      return NextResponse.json(
        { error: "Notion not connected for this form" },
        { status: 400 },
      );
    }

    if (configuredFields.length === 0) {
      return NextResponse.json(
        { error: "Form fields missing. Please republish the form and try again." },
        { status: 400 },
      );
    }

    const emailField = configuredFields.find((f) => f?.notionType === "email");
    if (!emailField?.name) {
      return NextResponse.json(
        { error: "Form config missing email field" },
        { status: 400 },
      );
    }

    const email = normalizeEmail(values?.[emailField.name]);
    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    const notionProperties = {};

    for (const field of configuredFields) {
      const name = field?.name;
      const notionType = field?.notionType;
      if (!name || !notionType) continue;

      const rawVal = values?.[name];
      const value = rawVal == null ? "" : String(rawVal).trim();
      const required = Boolean(field?.required);

      if (required && !value) {
        return NextResponse.json(
          { error: `Missing required field: ${field.placeholder || name}` },
          { status: 400 },
        );
      }
      if (!value) continue;

      if (notionType === "email") {
        notionProperties[name] = { email: normalizeEmail(value) };
      } else if (notionType === "url") {
        notionProperties[name] = { url: value };
      } else if (notionType === "phone_number") {
        notionProperties[name] = { phone_number: value };
      } else if (notionType === "number") {
        const num = Number(value);
        if (!Number.isFinite(num)) {
          return NextResponse.json(
            { error: `Invalid number for field: ${field.placeholder || name}` },
            { status: 400 },
          );
        }
        notionProperties[name] = { number: num };
      } else if (notionType === "title") {
        notionProperties[name] = {
          title: [{ type: "text", text: { content: value } }],
        };
      } else if (notionType === "rich_text") {
        notionProperties[name] = {
          rich_text: [{ type: "text", text: { content: value } }],
        };
      }
    }

    if (Object.keys(notionProperties).length === 0) {
      return NextResponse.json(
        { error: "No valid values submitted" },
        { status: 400 },
      );
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    const createRes = await fetch("https://api.notion.com/v1/pages", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${integration.access_token}`,
        "Notion-Version": notionVersion,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        parent: { database_id: integration.database_id },
        properties: notionProperties,
      }),
      signal: controller.signal,
    }).finally(() => clearTimeout(timeout));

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

    // 2) Record successful submission locally after Notion succeeds.
    const { error: insertErr } = await supabase.from("submissions").insert({
      form_id: formId,
      email,
    });

    if (insertErr) {
      const msg = String(insertErr?.message ?? "").toLowerCase();
      const looksLikeUniqueViolation = msg.includes("unique") || msg.includes("duplicate");

      if (!looksLikeUniqueViolation) {
        console.error("[submit] submission insert failed after notion success", insertErr);
      }
    }

    return NextResponse.json({ ok: true, pageId: createJson?.id }, { status: 200 });
  } catch (err) {
    console.error("[submit] Unexpected error", err);
    return NextResponse.json({ error: "Failed to submit" }, { status: 500 });
  }
}

