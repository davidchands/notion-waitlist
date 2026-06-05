import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

function normalizeEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const formId = body?.formId;
    const values =
      body?.values && typeof body.values === "object" ? body.values : {};

    if (!formId) {
      return NextResponse.json({ error: "Missing formId" }, { status: 400 });
    }

    // Use the regular (anon-safe) client to look up the public form — this is
    // allowed by the "forms public select published" RLS policy.
    const supabase = await createClient();

    const { data: form, error: formErr } = await supabase
      .from("forms")
      .select("id, is_published, user_id, database_id, form_config")
      .eq("id", formId)
      .maybeSingle();

    if (formErr) {
      console.error("[submit] form lookup failed", formErr);
      return NextResponse.json(
        { error: "Failed to validate form" },
        { status: 500 },
      );
    }

    if (!form?.id || !form?.is_published) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 });
    }

    // Use the admin (service-role) client to read the form owner's Notion token.
    // This bypasses RLS so that anonymous visitors can still trigger submissions
    // using the form owner's credentials — the token never leaves the server.
    let admin;
    try {
      admin = createAdminClient();
    } catch (err) {
      console.error("[submit] admin client init failed", err.message);
      return NextResponse.json(
        {
          error:
            "Server configuration error. Please contact the form owner.",
        },
        { status: 500 },
      );
    }

    // Try matching on both user_id and database_id first, then fall back to
    // user_id only (older forms may not have database_id stored on the form).
    const { data: exactMatch, error: exactErr } = await admin
      .from("integrations")
      .select("access_token, database_id")
      .eq("user_id", form.user_id)
      .eq("provider", "notion")
      .eq("database_id", form.database_id)
      .maybeSingle();

    if (exactErr) {
      console.error("[submit] integrations exact lookup error", exactErr);
    }

    let integration = exactMatch ?? null;

    if (!integration?.access_token) {
      const { data: fallbackData, error: fallbackErr } = await admin
        .from("integrations")
        .select("access_token, database_id")
        .eq("user_id", form.user_id)
        .eq("provider", "notion")
        .maybeSingle();

      if (fallbackErr) {
        console.error("[submit] integrations fallback lookup error", fallbackErr);
      }
      integration = fallbackData ?? null;
    }

    if (!integration?.access_token || !integration?.database_id) {
      console.error("[submit] no integration found for user", form.user_id, {
        formDatabaseId: form.database_id,
      });
      return NextResponse.json(
        {
          error:
            "This form's Notion connection is not set up. The form owner needs to reconnect Notion.",
        },
        { status: 400 },
      );
    }

    // Get live fields directly from Notion so submissions always match the
    // current database schema, even if the form hasn't been republished.
    const notionVersion = "2022-06-28";
    const dbRes = await fetch(
      `https://api.notion.com/v1/databases/${integration.database_id}`,
      {
        headers: {
          Authorization: `Bearer ${integration.access_token}`,
          "Notion-Version": notionVersion,
        },
      },
    );

    let liveFields = null;
    if (dbRes.ok) {
      const dbJson = await dbRes.json().catch(() => null);
      if (dbJson?.properties) {
        // Build a lightweight field map from the live schema.
        const { extractSupportedFieldsFromProperties } = await import(
          "@/lib/forms/notionFields"
        );
        liveFields = extractSupportedFieldsFromProperties(dbJson.properties);
      }
    }

    // Fall back to the stored fields if the live fetch failed.
    const fields =
      liveFields ??
      (Array.isArray(form?.form_config?.fields)
        ? form.form_config.fields
        : []);

    if (fields.length === 0) {
      return NextResponse.json(
        {
          error:
            "No form fields found. Please republish the form and try again.",
        },
        { status: 400 },
      );
    }

    const emailField = fields.find((f) => f?.notionType === "email");
    if (!emailField?.name) {
      return NextResponse.json(
        { error: "Your Notion database needs an Email property." },
        { status: 400 },
      );
    }

    const email = normalizeEmail(values?.[emailField.name]);
    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    const notionProperties = {};

    for (const field of fields) {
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
            {
              error: `Invalid number for field: ${field.placeholder || name}`,
            },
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
        { error: "Failed to submit. Please try again." },
        { status: 502 },
      );
    }

    // Record the submission locally (best-effort; duplicate emails are silently ignored).
    const { error: insertErr } = await supabase
      .from("submissions")
      .insert({ form_id: formId, email });

    if (insertErr) {
      const msg = String(insertErr?.message ?? "").toLowerCase();
      if (!msg.includes("unique") && !msg.includes("duplicate")) {
        console.error(
          "[submit] submission insert failed after notion success",
          insertErr,
        );
      }
    }

    return NextResponse.json({ ok: true, pageId: createJson?.id }, { status: 200 });
  } catch (err) {
    console.error("[submit] Unexpected error", err);
    return NextResponse.json({ error: "Failed to submit" }, { status: 500 });
  }
}
