import { createClient } from "@/lib/supabase/server";
import { generateSlug } from "@/lib/forms/slug";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const origin = new URL(request.url).origin;
    const body = await request.json().catch(() => ({}));
    const title = (body?.title ?? "").trim();
    const description = (body?.description ?? "").trim();
    const logoUrl = body?.logoUrl ?? "";
    const ctaLabel = (body?.ctaLabel ?? "Join the waitlist").trim();
    const fields = Array.isArray(body?.fields) ? body.fields : [];

    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;

    if (!userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    if (!title) {
      return NextResponse.json(
        { error: "Form title is required" },
        { status: 400 },
      );
    }

    // Load connected Notion integration so this published form remains tied to one DB.
    const { data: integration, error: integrationErr } = await supabase
      .from("integrations")
      .select("database_id")
      .eq("user_id", userId)
      .eq("provider", "notion")
      .maybeSingle();

    if (integrationErr) {
      console.error(
        "[forms/publish] integration lookup failed",
        integrationErr,
      );
      return NextResponse.json(
        { error: "Failed to load integration" },
        { status: 500 },
      );
    }
    if (!integration?.database_id) {
      return NextResponse.json(
        { error: "Please connect Notion database first" },
        { status: 400 },
      );
    }

    // Always publish to latest draft and regenerate slug on every click.
    const { data: latestForms, error: latestErr } = await supabase
      .from("forms")
      .select("id")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1);

    if (latestErr) {
      console.error("[forms/publish] latest lookup failed", latestErr);
      return NextResponse.json(
        { error: "Failed to load draft form" },
        { status: 500 },
      );
    }

    let formId = latestForms?.[0]?.id ?? null;

    if (!formId) {
      const { data: inserted, error: insertErr } = await supabase
        .from("forms")
        .insert({
          user_id: userId,
          title,
          description,
          database_id: integration.database_id,
        })
        .select("id")
        .single();

      if (insertErr) {
        console.error("[forms/publish] insert failed", insertErr);
        return NextResponse.json(
          { error: "Failed to create form" },
          { status: 500 },
        );
      }

      formId = inserted?.id ?? null;
    }

    // Generate a unique slug every publish.
    let slug = null;
    for (let i = 0; i < 8; i++) {
      const candidate = generateSlug(10);
      const { data: match } = await supabase
        .from("forms")
        .select("id")
        .eq("slug", candidate)
        .limit(1);

      if (!match?.[0]) {
        slug = candidate;
        break;
      }
    }

    if (!slug) {
      return NextResponse.json(
        { error: "Failed to generate unique slug" },
        { status: 500 },
      );
    }

    const formConfig = {
      logoUrl,
      ctaLabel: ctaLabel || "Join the waitlist",
      fields,
    };

    // Publish the form with latest config and new slug.
    const { error: publishErr } = await supabase
      .from("forms")
      .update({
        title,
        description,
        is_published: true,
        slug,
        database_id: integration.database_id,
        form_config: formConfig,
      })
      .eq("id", formId);

    if (publishErr) {
      console.error("[forms/publish] publish failed", publishErr);
      return NextResponse.json(
        { error: "Failed to publish form" },
        { status: 500 },
      );
    }

    const url = `${origin}/w/${encodeURIComponent(slug)}`;
    return NextResponse.json(
      { url, slug, formId, republished: true },
      { status: 200 },
    );
  } catch (err) {
    console.error("[forms/publish] Unexpected error", err);
    return NextResponse.json(
      { error: "Failed to publish form" },
      { status: 500 },
    );
  }
}
