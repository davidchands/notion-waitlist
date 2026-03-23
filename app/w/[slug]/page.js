import { createClient } from "@/lib/supabase/server";
import SubmitForm from "./SubmitForm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function WaitlistPage({ params }) {
  const slug = params?.slug;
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
    .select("id, title, description")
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

  return (
    <div className="bg-gray-100 min-h-screen flex items-center justify-center px-4">
      <SubmitForm
        formId={form.id}
        title={form.title ?? "Waitlist"}
        description={form.description ?? ""}
      />
    </div>
  );
}

