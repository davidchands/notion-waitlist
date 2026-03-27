import { createClient } from "@/lib/supabase/server";
import SubmitForm from "./SubmitForm";
import { extractSupportedFieldsFromProperties } from "@/lib/forms/notionFields";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function WaitlistPage({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;
  if (!slug) {
    return (
      <div className="bg-gray-100 min-h-screen flex items-center justify-center px-4">
        <div className="text-center text-sm text-gray-600">Invalid link.</div>
      </div>
    );
  }

  const supabase = await createClient();

  const { data: form, error } = await supabase
    .from("forms")
    .select("id, title, description, user_id, database_id, form_config")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    // Most common cause of public "404" behavior: RLS/public select isn't configured.
    console.error("[w/[slug]] form lookup failed", error);
    return (
      <div className="bg-gray-100 min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-lg p-6 text-center space-y-3">
          <div className="text-lg font-bold text-gray-900">This form isn’t accessible.</div>
          <div className="text-sm text-gray-600">
            It may not be published yet, or the Supabase RLS policy for public reads
            may not be applied. Re-check the `supabase-schema.sql` for the `forms public select published` policy.
          </div>
        </div>
      </div>
    );
  }

  if (!form?.id) {
    return (
      <div className="bg-gray-100 min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-lg p-6 text-center space-y-3">
          <div className="text-lg font-bold text-gray-900">Form not found.</div>
          <div className="text-sm text-gray-600">
            The slug may be incorrect, or the form might not be published (`is_published = true`).
          </div>
        </div>
      </div>
    );
  }

  let publicFields = Array.isArray(form?.form_config?.fields)
    ? form.form_config.fields
    : [];

  // Fallback: if stored config is missing/empty, derive fields from live Notion schema.
  if (publicFields.length === 0) {
    const { data: integration } = await supabase
      .from("integrations")
      .select("access_token, database_id")
      .eq("user_id", form.user_id)
      .eq("provider", "notion")
      .eq("database_id", form.database_id)
      .maybeSingle();

    if (integration?.access_token && integration?.database_id) {
      const notionRes = await fetch(
        `https://api.notion.com/v1/databases/${integration.database_id}`,
        {
          headers: {
            Authorization: `Bearer ${integration.access_token}`,
            "Notion-Version": "2022-06-28",
          },
        },
      );
      const notionJson = await notionRes.json().catch(() => null);
      if (notionRes.ok && notionJson?.properties) {
        publicFields = extractSupportedFieldsFromProperties(notionJson.properties);
      }
    }
  }

  return (
    <div className="bg-gray-100 min-h-screen flex items-center justify-center px-4">
      <SubmitForm
        formId={form.id}
        title={form.title ?? "Waitlist"}
        description={form.description ?? ""}
        logoUrl={form?.form_config?.logoUrl ?? ""}
        ctaLabel={form?.form_config?.ctaLabel ?? "Join the waitlist"}
        fields={publicFields}
      />
    </div>
  );
}

