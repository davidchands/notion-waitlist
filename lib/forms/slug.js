import crypto from "crypto";

function base64UrlEncode(buf) {
  return buf
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

// Short, URL-safe slug. No extra dependency required.
export function generateSlug(size = 10) {
  // size is the final URL-safe length (approx).
  const bytes = Math.ceil((size * 3) / 4);
  return base64UrlEncode(crypto.randomBytes(bytes)).slice(0, size);
}

