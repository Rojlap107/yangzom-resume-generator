/**
 * Domain-specific CSS selectors for extracting job descriptions from job board pages.
 * Ported from job_apply_assistant.py _extract_jd_text().
 */
export const JD_SELECTORS: Record<string, string[]> = {
  "weworkremotely.com": [
    ".lis-container__job__content__description",
    ".listing-container",
    "article",
  ],
  "remoteok.com": [".description", ".markdown", "article"],
  "himalayas.app": [
    ".job-description",
    "[data-testid='job-description']",
    "main",
  ],
  "jobicy.com": [".job_description", ".entry-content", "article"],
  "remotive.com": [".job-description", ".job-content", "main"],
};

export const FALLBACK_SELECTORS = ["main", "article", "body"];

export const FETCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) " +
    "AppleWebKit/537.36 (KHTML, like Gecko) " +
    "Chrome/120.0.0.0 Safari/537.36",
};

export function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return "";
  }
}
