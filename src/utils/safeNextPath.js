const CONTROL_OR_BACKSLASH = /[\u0000-\u001F\u007F\\]/;

export function safeNextPath(nextValue, origin) {
  const raw = String(nextValue || "");
  if (!raw || CONTROL_OR_BACKSLASH.test(raw)) return "/account";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/account";

  let parsed;
  try {
    parsed = new URL(raw, origin);
  } catch {
    return "/account";
  }

  const base = new URL(origin);
  if (parsed.origin !== base.origin) return "/account";
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "/account";
  if (!parsed.pathname.startsWith("/") || parsed.pathname.startsWith("//")) return "/account";
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}
