import { NextResponse } from "next/server";
import * as cheerio from "cheerio";
import {
  JD_SELECTORS,
  FALLBACK_SELECTORS,
  FETCH_HEADERS,
  getDomain,
} from "@/lib/jd-selectors";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();
    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    // Validate URL
    try {
      new URL(url);
    } catch {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
    }

    const resp = await fetch(url, {
      headers: FETCH_HEADERS,
      signal: AbortSignal.timeout(15_000),
    });

    if (!resp.ok) {
      return NextResponse.json(
        { error: `Failed to fetch: ${resp.status} ${resp.statusText}` },
        { status: 502 }
      );
    }

    const html = await resp.text();
    const $ = cheerio.load(html);
    const domain = getDomain(url);

    // Try domain-specific selectors first, then fallbacks
    let text = "";
    const selectorLists = [
      JD_SELECTORS[domain] || [],
      FALLBACK_SELECTORS,
    ];

    for (const selList of selectorLists) {
      for (const sel of selList) {
        const el = $(sel).first();
        if (el.length && (el.text() || "").trim().length > 100) {
          text = cleanText(el.text());
          break;
        }
      }
      if (text) break;
    }

    if (!text) {
      text = cleanText($("body").text());
    }

    // Extract emails
    const emails = [
      ...new Set(
        text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []
      ),
    ];

    return NextResponse.json({ text, emails });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

function cleanText(text: string): string {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .join("\n");
}
