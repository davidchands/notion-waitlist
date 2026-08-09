"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ConnectNotion from "@/components/ConnectNotion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import LogoUpload from "@/components/LogoUpload";
import { ArrowBigRight, Database } from "lucide-react";
import {
  extractSupportedFieldsFromProperties,
  formatLabel,
  mapPropertyToInputType,
} from "@/lib/forms/notionFields";
import { getApiErrorMessage, getErrorMessage } from "@/lib/errors";

export const dynamic = "force-dynamic";
const SELECT_DATABASE_MESSAGE = "Please select a database to continue";

function WorkspacePageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const notionErrorParam = searchParams.get("notion_error");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(notionErrorParam ?? "");
  const [dbInfo, setDbInfo] = useState(null);

  useEffect(() => {
    if (notionErrorParam === SELECT_DATABASE_MESSAGE) {
      router.replace("/workspace/select-database");
    }
  }, [notionErrorParam, router]);

  const [logo, setLogo] = useState("");
  const [appName, setAppName] = useState("");
  const [headline, setHeadline] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [publishUrl, setPublishUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const appNameRef = useRef(null);
  const headlineRef = useRef(null);

  const handleLogoUpload = (file) => {
    const previewUrl = URL.createObjectURL(file);
    setLogo(previewUrl);

    // Persistable image format for public page rendering.
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogo(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  async function handlePublish() {
    try {
      setPublishError("");
      if (publishing) return;
      setPublishing(true);

      const res = await fetch("/api/forms/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: appName || "Your Product Name",
          description: headline || "Join the waitlist for our Product",
          logoUrl: logo,
          ctaLabel: "Join the waitlist",
          fields: notionFields.map((field) => ({
            name: field.name,
            inputType: field.type,
            notionType: field.notionType,
            required: field.required,
            placeholder: formatLabel(field.name),
          })),
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(getApiErrorMessage(json, "Failed to publish form"));
      }

      setPublishUrl(json?.url ?? "");
      setCopied(false);
    } catch (e) {
      setPublishError(getErrorMessage(e, "Failed to publish form"));
    } finally {
      setPublishing(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function loadDatabase() {
      setLoading(true);
      try {
        const res = await fetch("/api/notion/database");
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          const message = getApiErrorMessage(
            json,
            "Unable to load connected database.",
          );
          if (message === SELECT_DATABASE_MESSAGE) {
            router.replace("/workspace/select-database");
            return;
          }
          if (isMounted) {
            setError(message);
            setDbInfo(null);
          }
          return;
        }

        if (isMounted) {
          setError("");
          setDbInfo(json);
        }
      } catch (e) {
        if (isMounted) {
          setError("Unable to load connected database.");
          setDbInfo(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadDatabase();
    return () => {
      isMounted = false;
    };
  }, [router]);

  const notionFields = useMemo(() => {
    const props = dbInfo?.properties;
    if (!props) return [];
    return extractSupportedFieldsFromProperties(props).map((field) => ({
      name: field.name,
      type: mapPropertyToInputType({ type: field.notionType }),
      notionType: field.notionType,
      required: field.required,
    }));
  }, [dbInfo]);

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col items-center justify-center px-4 py-12">
      {!loading && dbInfo && (
        <div className="w-full max-w-lg space-y-1 mb-6 text-center">
          <h1 className="text-2xl font-bold text-[#133d04]">
            Design your form
          </h1>
          <div className="inline-flex items-center gap-1.5 text-xs text-gray-500 bg-white border rounded-full px-3 py-1">
            <Database size={12} className="text-primary" />
            Connected to &ldquo;{dbInfo.title}&rdquo;
          </div>
        </div>
      )}

      {!loading && dbInfo && (
        <div className="w-full max-w-lg space-y-4 mb-6">
          {publishError && (
            <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {publishError}
            </div>
          )}

          <Button
            className="w-full cursor-pointer font-bold hover:bg-[#53b830] gap-2"
            type="button"
            disabled={publishing}
            onClick={handlePublish}
          >
            {publishing ? "Publishing..." : "Publish & Share Link"}{" "}
            <ArrowBigRight />
          </Button>

          {publishUrl && (
            <div className="space-y-2">
              <div className="text-xs text-gray-500 text-center">
                Share link:{" "}
                <a
                  href={publishUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2"
                >
                  {publishUrl}
                </a>
              </div>

              <Button
                className="w-full cursor-pointer font-bold"
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(publishUrl);
                    setCopied(true);
                  } catch {
                    setPublishError(
                      "Could not copy link. Please copy it manually.",
                    );
                  }
                }}
              >
                {copied ? "Copied!" : "Copy to clipboard"}
              </Button>

              <Button
                className="w-full cursor-pointer font-bold hover:bg-[#53b830] gap-2"
                type="button"
                onClick={() => {
                  if (!publishUrl) return;
                  window.open(publishUrl, "_blank", "noopener,noreferrer");
                }}
              >
                Open share link <ArrowBigRight />
              </Button>
            </div>
          )}
        </div>
      )}

      <Card className="w-full max-w-lg p-8 space-y-6">
        {loading && !dbInfo && (
          <div className="text-sm text-gray-600">Loading…</div>
        )}

        {!loading && error && (
          <div className="space-y-3">
            <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
            <div className="flex justify-center">
              <ConnectNotion />
            </div>
          </div>
        )}

        {!loading && dbInfo && (
          <div className="space-y-6">
            <div className="text-center text-xs font-semibold uppercase tracking-wide text-gray-400">
              Live preview
            </div>
            {/* Top section: Logo + editable App Name + Headline */}
            <div className="flex flex-col items-center space-y-4">
              <LogoUpload onUpload={handleLogoUpload} />

              {/* App Name */}
              <div className="flex items-center justify-between gap-4 ">
                <hr className="w-25 "></hr>
                <div
                  ref={appNameRef}
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => setAppName(e.currentTarget.textContent)}
                  className="text-lg py-2 font-semibold focus:outline-none text-center text-[#939492]"
                >
                  {!appName ? "Your Product Name" : appName}
                </div>
                <hr className="w-25"></hr>
              </div>
              {/* Headline */}
              <div
                ref={headlineRef}
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => setHeadline(e.currentTarget.textContent)}
                className="text-xl text-gray-700 p-3 font-bold text-center leading-8 mb-3"
              >
                {!headline ? "Join the waitlist for our Product" : headline}
              </div>
            </div>

            {/* Form fields stacked top-to-bottom */}
            <div className="flex flex-col space-y-4">
              {notionFields.map((field) => (
                <div key={field.name} className="flex flex-col gap-1">
                  <label
                    htmlFor={field.name}
                    className="text-xs font-medium text-gray-500"
                  >
                    {formatLabel(field.name)}
                    {field.required && (
                      <span className="text-red-400"> *</span>
                    )}
                  </label>
                  <input
                    id={field.name}
                    type={field.type}
                    placeholder={formatLabel(field.name)}
                    className="w-full px-3 py-2 border rounded-md bg-black/5 focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              ))}

              <Button
                className="w-full cursor-pointer font-bold hover:bg-[#53b830] gap-2"
                type="button"
                disabled={!publishUrl}
                onClick={() => {
                  if (!publishUrl) {
                    setPublishError("Publish your form first.");
                    return;
                  }
                  window.open(publishUrl, "_blank", "noopener,noreferrer");
                }}
              >
                Join the waitlist <ArrowBigRight />
              </Button>

              <p className="text-xs uppercase tracking-wide text-gray-400 text-center mt-5">
                Powered by Waitlist Form
              </p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense fallback={<div className="text-sm text-gray-600">Loading…</div>}>
      <WorkspacePageInner />
    </Suspense>
  );
}
