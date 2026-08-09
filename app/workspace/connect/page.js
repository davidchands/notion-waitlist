"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ConnectNotion from "@/components/ConnectNotion";
import { Card } from "@/components/ui/card";
import { Database, ShieldCheck, RefreshCcw } from "lucide-react";
import { getErrorMessage } from "@/lib/errors";

export const dynamic = "force-dynamic";

const steps = [
  {
    icon: ShieldCheck,
    title: "Secure authorization",
    description: "You'll be redirected to Notion to approve access. We never see your password.",
  },
  {
    icon: Database,
    title: "Pick a database",
    description: "Choose which database should receive your form submissions.",
  },
  {
    icon: RefreshCcw,
    title: "Always in sync",
    description: "Your form's fields update automatically whenever your database schema changes.",
  },
];

function ConnectNotionPageInner() {
  const searchParams = useSearchParams();
  const notionError = searchParams.get("notion_error");

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <Card className="w-full max-w-lg p-8 space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold text-[#133d04]">Connect Notion</h1>
          <p className="text-sm text-gray-600">
            Authorize access to your Notion workspace so we can sync submissions
            to your database. After you connect, you can build and publish your
            waitlist form.
          </p>
        </div>

        {notionError && (
          <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {getErrorMessage(notionError, "Something went wrong connecting Notion.")}
          </div>
        )}

        <div className="space-y-4 rounded-xl border bg-gray-50/60 p-4">
          {steps.map((step) => (
            <div key={step.title} className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <step.icon size={16} />
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-800">
                  {step.title}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {step.description}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center pt-2">
          <ConnectNotion />
        </div>
      </Card>
    </div>
  );
}

export default function ConnectNotionPage() {
  return (
    <Suspense fallback={<div className="text-sm text-gray-600">Loading…</div>}>
      <ConnectNotionPageInner />
    </Suspense>
  );
}
