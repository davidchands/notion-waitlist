"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowBigRight } from "lucide-react";

export default function SubmitForm({ formId, title, description }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formId, email }),
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json?.error ?? "Submission failed");
      }

      setSuccess(true);
    } catch (err) {
      setError(err?.message ?? "Submission failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-lg p-8 space-y-6">
      {!success && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3 text-center">
            <div className="text-2xl font-bold text-gray-900">{title}</div>
            {description ? (
              <div className="text-gray-600">{description}</div>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full px-3 py-2 border rounded-md bg-black/5 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {error && (
            <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <Button
            className="w-full cursor-pointer font-bold hover:bg-[#53b830] gap-2"
            type="submit"
            disabled={loading}
          >
            {loading ? "Submitting..." : "Join waitlist"} <ArrowBigRight />
          </Button>
        </form>
      )}

      {success && (
        <div className="space-y-3 text-center">
          <div className="text-lg font-bold text-gray-900">
            You're on the waitlist 🎉
          </div>
          <div className="text-sm text-gray-600">Thanks for joining!</div>
        </div>
      )}
    </Card>
  );
}

