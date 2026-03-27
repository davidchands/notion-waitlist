"use client";

import ConnectNotion from "@/components/ConnectNotion";
import { Card } from "@/components/ui/card";

export default function ConnectNotionPage() {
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
        <div className="flex justify-center pt-2">
          <ConnectNotion />
        </div>
      </Card>
    </div>
  );
}
