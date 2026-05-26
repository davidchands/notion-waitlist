import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";

function safeNextPath(next, fallback = "/workspace") {
  if (!next || typeof next !== "string") return fallback;
  const trimmed = next.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return fallback;
  return trimmed;
}

export async function GET(request) {
  const url = new URL(request.url);
  const next = safeNextPath(url.searchParams.get("next"));

  const code = url.searchParams.get("code");
  const token_hash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");

  try {
    const supabase = await createClient();

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) throw error;
    } else if (token_hash && type) {
      const { error } = await supabase.auth.verifyOtp({ token_hash, type });
      if (error) throw error;
    }

    return NextResponse.redirect(new URL(next, url.origin));
  } catch (err) {
    const errorMsg = encodeURIComponent(
      getErrorMessage(err, "Could not finish authentication."),
    );
    return NextResponse.redirect(
      new URL(`/login?error=${errorMsg}`, url.origin),
    );
  }
}

