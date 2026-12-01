export function parseContactEmails(value?: string | string[] | null): string[] {
  if (!value) return [];

  let candidates: string[];
  if (Array.isArray(value)) {
    candidates = value;
  } else {
    const trimmed = value.trim();
    if (!trimmed) return [];

    try {
      const parsed = JSON.parse(trimmed);
      candidates = Array.isArray(parsed) ? parsed : [trimmed];
    } catch {
      candidates = trimmed.split(/[;,\n]+/);
    }
  }

  return Array.from(
    new Set(candidates.map((email) => String(email).trim()).filter(Boolean)),
  );
}

export function serializeContactEmails(emails: string[]): string {
  return parseContactEmails(emails).join(", ");
}
