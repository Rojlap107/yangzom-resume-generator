export function sanitizeFilename(name: string): string {
  return name
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "_")
    .slice(0, 50);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function roleTypeLabel(rt: string): string {
  const labels: Record<string, string> = {
    ba_da: "Business/Data Analyst",
    admin: "Administrative",
    it_tech: "IT/Tech Support",
    customer_service: "Customer Service",
    accounting: "Accounting/Finance",
    data_entry: "Data Entry",
  };
  return labels[rt] || rt;
}

/**
 * Attempt to parse JSON from a string that may contain markdown code fences.
 */
export function parseJSONFromResponse<T>(text: string): T {
  // Try direct parse first
  try {
    return JSON.parse(text);
  } catch {
    // Strip markdown code fences
    const match = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
    if (match) {
      return JSON.parse(match[1].trim());
    }
    throw new Error("Could not parse JSON from response");
  }
}
