/** Only allow redirects to paths inside this site (blocks "https://evil.com" and "//evil.com"). */
export function safeCallbackUrl(value: string | null | undefined, fallback = "/") {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}
