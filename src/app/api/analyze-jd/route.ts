import { NextResponse } from "next/server";
import { getAnthropicClient, MODEL } from "@/lib/anthropic";
import { buildAnalyzeJDPrompt } from "@/lib/prompts";
import { parseJSONFromResponse } from "@/lib/utils";
import type { JDAnalysis } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const { text } = await req.json();
    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Job description text is required" },
        { status: 400 }
      );
    }

    const client = getAnthropicClient();
    const prompt = buildAnalyzeJDPrompt(text);

    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 2048,
      system: prompt.system,
      messages: [{ role: "user", content: prompt.user }],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      return NextResponse.json(
        { error: "Unexpected response format" },
        { status: 500 }
      );
    }

    const analysis = parseJSONFromResponse<JDAnalysis>(content.text);
    analysis.rawText = text;

    return NextResponse.json(analysis);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
