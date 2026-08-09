"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowBigRight } from "lucide-react";
import { getApiErrorMessage, getErrorMessage } from "@/lib/errors";

export default function SubmitForm({
  formId,
  title,
  description,
  logoUrl,
  ctaLabel,
  fields,
}) {
  const normalizedFields = Array.isArray(fields) ? fields : [];
  const [values, setValues] = useState(() => {
    const initial = {};
    normalizedFields.forEach((f) => {
      initial[f.name] = "";
    });
    return initial;
  });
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
        body: JSON.stringify({ formId, values }),
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(getApiErrorMessage(json, "Submission failed"));
      }

      setSuccess(true);
    } catch (err) {
      setError(getErrorMessage(err, "Submission failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-lg p-8 space-y-6">
      {!success && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col items-center space-y-4">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt="Form logo"
                className="mx-auto h-40 object-contain"
              />
            ) : null}
            <div className="flex items-center justify-between gap-4">
              <hr className="w-25" />
              <div className="text-lg py-2 font-semibold text-center text-[#939492]">
                {title}
              </div>
              <hr className="w-25" />
            </div>
            <div className="text-xl text-gray-700 p-3 font-bold text-center leading-8 mb-3">
              {description}
            </div>
          </div>

          <div className="flex flex-col space-y-4">
            {normalizedFields.map((field) => (
              <div key={field.name} className="flex flex-col gap-1">
                <label htmlFor={field.name} className="text-xs font-medium text-gray-500">
                  {field.placeholder || field.name}
                  {field.required && <span className="text-red-400"> *</span>}
                </label>
                <input
                  id={field.name}
                  name={field.name}
                  type={field.inputType || "text"}
                  required={Boolean(field.required)}
                  value={values[field.name] ?? ""}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [field.name]: e.target.value,
                    }))
                  }
                  placeholder={field.placeholder || field.name}
                  className="w-full px-3 py-2 border rounded-md bg-black/5 focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            ))}
            {normalizedFields.length === 0 && (
              <div className="rounded-md bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-700">
                This form has no supported Notion fields to render.
              </div>
            )}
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
            {loading ? "Submitting..." : ctaLabel || "Join waitlist"}{" "}
            <ArrowBigRight />
          </Button>

          <p className="text-xs uppercase tracking-wide text-gray-400 text-center mt-5">
            Powered by Waitlist Form
          </p>
        </form>
      )}

      {success && (
        <div className="space-y-3 text-center py-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-2xl">
            🎉
          </div>
          <div className="text-lg font-bold text-gray-900">
            You&apos;re on the waitlist!
          </div>
          <div className="text-sm text-gray-600">
            Thanks for joining {title ? `the ${title} waitlist` : "the waitlist"}. We&apos;ll be in touch.
          </div>
        </div>
      )}
    </Card>
  );
}
