export function truncateLabel(
  text: string,
  maxWords: number,
  maxChars: number,
): string {
  const trimmed = text.trim().replace(/\s+/g, " ");
  if (!trimmed) return "";

  const words = trimmed.split(" ").slice(0, maxWords);
  let result = words.join(" ");

  if (result.length > maxChars) {
    result = `${result.slice(0, maxChars - 1).trim()}…`;
  }

  return result;
}

export function formatBlockLabel(label: string): string {
  return truncateLabel(label, 3, 28);
}

export function formatBlockDescription(description: string): string {
  return truncateLabel(description, 8, 56);
}

const MAX_EDGE_LABEL_CHARS = 14;

export function formatEdgeLabel(label: string | undefined): string | undefined {
  if (!label?.trim()) return undefined;

  const truncated = truncateLabel(label, 2, MAX_EDGE_LABEL_CHARS);
  if (!truncated || truncated.length > MAX_EDGE_LABEL_CHARS) {
    return undefined;
  }

  return truncated;
}

export function dedupeConnectionKey(from: string, to: string): string {
  return `${from}->${to}`;
}

export type HardwareConnectionEdgeData = {
  label?: string;
  showLabel?: boolean;
};
