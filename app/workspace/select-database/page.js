"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { getApiErrorMessage, getErrorMessage } from "@/lib/errors";

export default function SelectDatabasePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [databases, setDatabases] = useState([]);
  const [error, setError] = useState("");
  const [selectingId, setSelectingId] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadDatabases() {
      setLoading(true);
      try {
        const res = await fetch("/api/notion/databases");
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (isMounted) {
            setError(getApiErrorMessage(json, "Unable to load Notion databases."));
          }
          return;
        }
        if (isMounted) {
          setDatabases(Array.isArray(json?.databases) ? json.databases : []);
        }
      } catch (e) {
        if (isMounted) setError(getErrorMessage(e, "Unable to load Notion databases."));
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadDatabases();
    return () => {
      isMounted = false;
    };
  }, []);

  async function handleSelect(databaseId) {
    if (selectingId) return;
    setSelectingId(databaseId);
    setError("");
    try {
      const res = await fetch("/api/notion/database", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ databaseId }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(getApiErrorMessage(json, "Failed to select database"));
      }
      router.push("/workspace");
    } catch (e) {
      setError(getErrorMessage(e, "Failed to select database"));
      setSelectingId("");
    }
  }

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <Card className="w-full max-w-lg p-8 space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold text-[#133d04]">Select a database</h1>
          <p className="text-sm text-gray-600">
            Choose which Notion database should receive your waitlist submissions.
          </p>
        </div>

        {loading && (
          <div className="flex justify-center py-6">
            <Spinner size={24} />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && databases.length === 0 && (
          <div className="space-y-3 text-center">
            <p className="text-sm text-gray-600">
              No databases were shared with this connection. Reconnect Notion
              and make sure to select a database (or a page containing one)
              when prompted.
            </p>
            <Button
              type="button"
              className="font-semibold cursor-pointer"
              onClick={() => (window.location.href = "/api/notion/auth")}
            >
              Reconnect Notion
            </Button>
          </div>
        )}

        {!loading && databases.length > 0 && (
          <div className="space-y-2">
            {databases.map((db) => (
              <button
                key={db.id}
                type="button"
                disabled={Boolean(selectingId)}
                onClick={() => handleSelect(db.id)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-md border text-left text-sm font-medium hover:bg-black/5 disabled:opacity-60 cursor-pointer"
              >
                <span>{db.title}</span>
                {selectingId === db.id ? (
                  <Spinner size={16} />
                ) : (
                  <span className="text-xs text-gray-400">Select</span>
                )}
              </button>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
