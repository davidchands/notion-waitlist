import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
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

  // Regular client is fine here — the "forms public select published" RLS
  // policy already allows anonymous reads of published forms.
  const supabase = await createClient();

  const { data: form, error } = await supabase
    .from("forms")
    .select("id, title, description, user_id, database_id, form_config")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    console.error("[w/[slug]] form lookup failed", error);
    return (
      <div className="bg-gray-100 min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-lg p-6 text-center space-y-3">
          <div className="text-lg font-bold text-gray-900">
            This form isn't available right now.
          </div>
          <div className="text-sm text-gray-600">
            Please try again in a few minutes.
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
            This link may be incorrect or the form is no longer published.
          </div>
        </div>
      </div>
    );
  }

  // Always load live fields from Notion using the admin client (bypasses RLS)
  // so the form reflects the current database schema without republishing.
  let publicFields = [];
  try {
    const admin = createAdminClient();
    const { data: integration } = await admin
      .from("integrations")
      .select("access_token, database_id")
      .eq("user_id", form.user_id)
      .eq("provider", "notion")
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
  } catch (err) {
    console.error("[w/[slug]] failed to load live Notion fields", err.message);
    // Fall back to stored fields so the form can still render.
    publicFields = Array.isArray(form?.form_config?.fields)
      ? form.form_config.fields
      : [];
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
