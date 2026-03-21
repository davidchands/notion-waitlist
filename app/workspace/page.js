"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import ConnectNotion from "@/components/ConnectNotion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import LogoUpload from "@/components/LogoUpload";
import { ArrowBigRight } from "lucide-react";

function mapPropertyToInputType(property) {
  const type = property?.type;
  switch (type) {
    case "email":
      return "email";
    case "url":
      return "url";
    case "phone_number":
      return "tel";
    case "number":
      return "number";
    default:
      return "text";
  }
}

function formatLabel(name) {
  return name.replace(/[_-]+/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

export default function WorkspacePage() {
  const searchParams = useSearchParams();
  const notionErrorParam = searchParams.get("notion_error");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(notionErrorParam ?? "");
  const [dbInfo, setDbInfo] = useState(null);

  const [logo, setLogo] = useState("");
  const [appName, setAppName] = useState("");
  const [headline, setHeadline] = useState("");

  const appNameRef = useRef(null);
  const headlineRef = useRef(null);

  const handleLogoUpload = (file) => {
    const previewUrl = URL.createObjectURL(file);
    setLogo(previewUrl);
  };

  useEffect(() => {
    let isMounted = true;

    async function loadDatabase() {
      setLoading(true);
      try {
        const res = await fetch("/api/notion/database");
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (isMounted) {
            setError(json?.error ?? "Unable to load connected database.");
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
  }, []);

  const notionFields = useMemo(() => {
    const props = dbInfo?.properties;
    if (!props) return [];
    return Object.entries(props).map(([name, prop]) => ({
      name,
      type: mapPropertyToInputType(prop),
    }));
  }, [dbInfo]);

  return (
    <div className="bg-gray-100 min-h-screen flex items-center justify-center px-4">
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
                {!headline
                  ? "Join the waitlist for our Product"
                  : headline}
              </div>
            </div>

            {/* Form fields stacked top-to-bottom */}
            <div className="flex flex-col space-y-4">
              {notionFields.map((field) => (
                <div key={field.name} className="flex flex-col">
                  <input
                    id={field.name}
                    type={field.type}
                    placeholder={formatLabel(field.name)}
                    className="w-full px-3 py-2 border rounded-md bg-black/5 focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              ))}

              <Button className="w-full mt-2 cursor-pointer font-bold hover:bg-[#53b830] gap-2" type="button">
                Join the waitlist <ArrowBigRight/>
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