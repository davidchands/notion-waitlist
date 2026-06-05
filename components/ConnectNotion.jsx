"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export default function ConnectNotion() {
  const [loading, setLoading] = useState(false);

  function handleClick() {
    if (loading) return;
    setLoading(true);
    window.location.href = "/api/notion/auth";
  }

  return (
    <Button
      type="button"
      className={"font-semibold p-6 rounded-xl cursor-pointer"}
      onClick={handleClick}
      disabled={loading}
    >
      {loading ? (
        <>
          <Spinner size={18} />
          Connecting…
        </>
      ) : (
        <>Connect Notion</>
      )}
    </Button>
  );
}
