"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ConnectNotion from "@/components/ConnectNotion";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import LogoUpload from "@/components/LogoUpload";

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
  // Turn snake_case / kebab-case into a nicer label.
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

  const handleLogoUpload = (file) => {
    const previewUrl = URL.createObjectURL(file)
    setLogo(previewUrl)
  }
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
      <Card className="w-full max-w-3xl p-8 space-y-6">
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
            <div className="space-y-2 text-center">
              <LogoUpload onUpload={handleLogoUpload}/>
                <div className="space-y-1">
                  <Label htmlFor="appName">App / Project name</Label>
                  <Input
                    id="appName"
                    placeholder="Payroll Schedule App"
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                  />
  </div>
  <h1 className="text-2xl font-semibold mt-7">
                Join the waitlist for our
  </h1>
  <p className="text-primary font-semibold">
    {appName || "Your Product Name"}
  </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="md:col-span-1 space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="headline">Headline</Label>
                  <Input
                    id="headline"
                    placeholder="Join the waitlist for our next-gen product"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                  />
                </div>
              </div>

              <div className="md:col-span-2 space-y-4">
                <div className="space-y-3">
                  {notionFields.map((field) => (
                    <div key={field.name} className="space-y-1">
                      <Label htmlFor={field.name}>{formatLabel(field.name)}</Label>
                      <Input
                        id={field.name}
                        type={field.type}
                        placeholder={formatLabel(field.name)}
                        className="bg-black/5"
                      />
                    </div>
                  ))}
                </div>

                <Button className="w-full mt-4" type="button">
                  Join the waitlist
                </Button>

                <p className="text-xs uppercase tracking-wide text-gray-400 text-center mt-5">
                Powered by Waitlist Form
                </p>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

