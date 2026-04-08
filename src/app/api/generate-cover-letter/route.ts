import { NextResponse } from "next/server";
import { getAnthropicClient, MODEL } from "@/lib/anthropic";
import { buildGenerateCoverLetterPrompt } from "@/lib/prompts";
import { parseJSONFromResponse } from "@/lib/utils";
import type { JDAnalysis, ResumeData, CoverLetterData } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const { jdAnalysis, resumeData } = (await req.json()) as {
      jdAnalysis: JDAnalysis;
      resumeData: ResumeData;
    };

    if (!jdAnalysis || !resumeData) {
      return NextResponse.json(
        { error: "Both jdAnalysis and resumeData are required" },
        { status: 400 }
      );
    }

    const client = getAnthropicClient();
    const prompt = buildGenerateCoverLetterPrompt(jdAnalysis, resumeData);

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

    const coverLetter = parseJSONFromResponse<CoverLetterData>(content.text);

    return NextResponse.json(coverLetter);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
