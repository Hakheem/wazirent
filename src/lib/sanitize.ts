export function sanitizeText(input: string | undefined | null) {
  if (!input) return input;
  // Remove script tags and trim
  return input.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "").trim();
}
