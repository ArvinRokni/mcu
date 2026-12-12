const MAX_REDIRECT = 512;

/** Only same-origin paths are accepted, so `?redirect=` cannot become an open redirect. */
export function safeRedirect(value: string | null | undefined): string {
  if (!value || value.length > MAX_REDIRECT) {
    return "/";
  }

  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/";
  }

  if (/[\u0000-\u001f\u007f]/.test(value)) {
    return "/";
  }

  return value;
}
