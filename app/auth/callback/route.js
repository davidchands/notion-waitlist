import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request) {
  const url = new URL(request.url);
  const next = url.searchParams.get("next") || "/workspace";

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
      err?.message ?? "Could not finish authentication.",
    );
    return NextResponse.redirect(
      new URL(`/login?error=${errorMsg}`, url.origin),
    );
  }
}

