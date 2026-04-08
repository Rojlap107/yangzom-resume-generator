import { NextResponse } from "next/server";
import { getAnthropicClient, MODEL } from "@/lib/anthropic";
import { buildGenerateResumePrompt } from "@/lib/prompts";
import { parseJSONFromResponse } from "@/lib/utils";
import type { JDAnalysis, ResumeData } from "@/lib/types";

const VALID_COMPANIES = new Set([
  "Miniso",
  "Brand Glow Up",
  "OESON",
  "Outlier AI",
  "Patient Care Trust (NGO)",
]);

export async function POST(req: Request) {
  try {
    const { jdAnalysis } = (await req.json()) as { jdAnalysis: JDAnalysis };
    if (!jdAnalysis) {
      return NextResponse.json(
        { error: "JD analysis is required" },
        { status: 400 }
      );
    }

    const client = getAnthropicClient();
    const prompt = buildGenerateResumePrompt(jdAnalysis);

    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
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

    const resume = parseJSONFromResponse<ResumeData>(content.text);

    // Validate: no fabricated companies
    for (const exp of resume.experience) {
      if (!VALID_COMPANIES.has(exp.company)) {
        return NextResponse.json(
          {
            error: `Validation failed: unknown company "${exp.company}". Regenerating...`,
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(resume);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
