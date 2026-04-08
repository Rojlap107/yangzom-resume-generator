import { getAnthropicClient, MODEL } from "@/lib/anthropic";
import { buildChatPrompt } from "@/lib/prompts";
import type {
  JDAnalysis,
  ResumeData,
  CoverLetterData,
  ChatMessage,
} from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      messages,
      currentDocument,
      documentType,
      jdAnalysis,
    } = body as {
      messages: ChatMessage[];
      currentDocument: ResumeData | CoverLetterData;
      documentType: "resume" | "cover_letter";
      jdAnalysis: JDAnalysis;
    };

    if (!currentDocument || !documentType || !jdAnalysis) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const client = getAnthropicClient();
    const systemPrompt = buildChatPrompt(
      documentType,
      currentDocument,
      jdAnalysis
    );

    // Build message history for Claude
    const claudeMessages = messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    const stream = await client.messages.stream({
      model: MODEL,
      max_tokens: 4096,
      system: systemPrompt,
      messages: claudeMessages,
    });

    // Stream text chunks to client
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta"
            ) {
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
