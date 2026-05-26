const DEFAULT_MESSAGE = "Something went wrong. Please try again.";

/**
 * Turn API / Supabase / Error values into a short user-facing string.
 * Never returns raw JSON blobs or huge technical dumps.
 */
export function getErrorMessage(value, fallback = DEFAULT_MESSAGE) {
  if (value == null || value === "") return fallback;
  if (typeof value === "string") return sanitizeUserFacingMessage(value, fallback);
  if (value instanceof Error) {
    return sanitizeUserFacingMessage(value.message, fallback);
  }
  if (typeof value === "object") {
    if (typeof value.error === "string") {
      return sanitizeUserFacingMessage(value.error, fallback);
    }
    if (typeof value.message === "string") {
      return sanitizeUserFacingMessage(value.message, fallback);
    }
    if (typeof value.error_description === "string") {
      return sanitizeUserFacingMessage(value.error_description, fallback);
    }
  }
  return fallback;
}

/** Read `{ error: "..." }` (or similar) from a fetch JSON body. */
export function getApiErrorMessage(json, fallback = DEFAULT_MESSAGE) {
  if (!json || typeof json !== "object") return fallback;
  return getErrorMessage(json.error ?? json.message, fallback);
}

function sanitizeUserFacingMessage(message, fallback) {
  const trimmed = String(message ?? "").trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) return fallback;
  if (trimmed.length > 280) return fallback;
  return trimmed;
}
