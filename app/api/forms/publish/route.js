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

    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;

    if (!userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    if (!title) {
      return NextResponse.json({ error: "Form title is required" }, { status: 400 });
    }

    // 1) If the user already has a published form, don't regenerate slug.
    const { data: publishedForms, error: publishedErr } = await supabase
      .from("forms")
      .select("id, slug")
      .eq("user_id", userId)
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(1);

    if (publishedErr) {
      console.error("[forms/publish] published lookup failed", publishedErr);
      return NextResponse.json(
        { error: "Failed to load published form" },
        { status: 500 },
      );
    }

    const existingPublished = publishedForms?.[0];
    if (existingPublished?.slug) {
      // Keep behavior simple: update title/description, but reuse slug.
      await supabase
        .from("forms")
        .update({ title, description })
        .eq("id", existingPublished.id);

      const url = `${origin}/w/${encodeURIComponent(existingPublished.slug)}`;
      return NextResponse.json(
        {
          url,
          slug: existingPublished.slug,
          formId: existingPublished.id,
          alreadyPublished: true,
        },
        { status: 200 },
      );
    }

    // 2) Otherwise publish the user's latest form (or create one).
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
        .insert({ user_id: userId, title, description })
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
    } else {
      const { error: updateErr } = await supabase
        .from("forms")
        .update({ title, description })
        .eq("id", formId);
      if (updateErr) {
        console.error("[forms/publish] update draft failed", updateErr);
        return NextResponse.json(
          { error: "Failed to update form" },
          { status: 500 },
        );
      }
    }

    // 3) Generate a unique slug.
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

    // 4) Publish.
    const { error: publishErr } = await supabase
      .from("forms")
      .update({ is_published: true, slug })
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
      { url, slug, formId, alreadyPublished: false },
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

