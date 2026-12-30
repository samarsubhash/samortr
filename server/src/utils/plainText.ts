export function extractPlainText(node: unknown): string {
  if (!node || typeof node !== "object") return "";
  const record = node as { text?: unknown; content?: unknown[] };
  const parts: string[] = [];

  if (typeof record.text === "string") {
    parts.push(record.text);
  }
  if (Array.isArray(record.content)) {
    for (const child of record.content) {
      const text = extractPlainText(child);
      if (text) parts.push(text);
    }
  }

  return parts.join(" ").replace(/\s+/g, " ").trim();
}
