"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { nanoid } from "nanoid";
import {
  ArrowLeft,
  Download,
  Save,
  Loader2,
  Send,
  ArrowRight,
  ChevronRight,
  Eye,
  EyeOff,
  MessageCircle,
  X,
  Home,
  Pencil,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { useWorkspaceStore } from "@/store/workspace-store";
import { roleTypeLabel, parseJSONFromResponse } from "@/lib/utils";
import type { ResumeData, CoverLetterData, ChatMessage } from "@/lib/types";

// ─── EDITABLE TEXT COMPONENT ──────────────────────────────────────────────
function EditableText({
  value,
  onChange,
  tag: Tag = "span",
  className = "",
}: {
  value: string;
  onChange: (v: string) => void;
  tag?: "span" | "p" | "h1" | "h2" | "h3" | "div";
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  const handleBlur = () => {
    if (ref.current) {
      const newText = ref.current.innerText.trim();
      if (newText !== value) onChange(newText);
    }
  };

  return (
    <Tag
      ref={ref as React.RefObject<HTMLElement & HTMLSpanElement & HTMLParagraphElement & HTMLHeadingElement & HTMLDivElement>}
      contentEditable
      suppressContentEditableWarning
      onBlur={handleBlur}
      className={className}
      dangerouslySetInnerHTML={{ __html: value }}
    />
  );
}

// ─── RESUME VIEWER ────────────────────────────────────────────────────────
function ResumeViewer({
  data,
  onUpdate,
}: {
  data: ResumeData;
  onUpdate: (d: ResumeData) => void;
}) {
  const pageRef = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  // A4 height in px at 96dpi: 297mm ≈ 1123px
  const A4_HEIGHT_PX = 1123;

  useEffect(() => {
    const el = pageRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      setIsOverflowing(el.scrollHeight > A4_HEIGHT_PX + 2);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [data]);

  const updateExp = (idx: number, field: string, val: string | string[]) => {
    const exp = [...data.experience];
    exp[idx] = { ...exp[idx], [field]: val };
    onUpdate({ ...data, experience: exp });
  };

  const updateBullet = (expIdx: number, bulletIdx: number, val: string) => {
    const exp = [...data.experience];
    const bullets = [...exp[expIdx].bullets];
    bullets[bulletIdx] = val;
    exp[expIdx] = { ...exp[expIdx], bullets };
    onUpdate({ ...data, experience: exp });
  };

  return (
    <div>
      {isOverflowing && (
        <div className="flex items-center gap-2 text-sm text-amber bg-amber-surface px-4 py-2 rounded-xl mb-2">
          <span className="text-lg">⚠</span>
          Content extends beyond one page. The dashed red line shows the page
          break. You can download as a 2-page PDF, or use the AI assistant to
          trim it.
        </div>
      )}
      <div className="a4-page-wrapper">
        {/* Page break indicator */}
        {isOverflowing && <div className="a4-page-break" />}
        <div
          ref={pageRef}
          className="a4-page mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-1">
            <EditableText
              tag="h1"
              value={data.contact.name}
              onChange={(v) =>
                onUpdate({ ...data, contact: { ...data.contact, name: v } })
              }
              className="text-[18pt] font-bold"
            />
            <p className="text-[9pt] text-gray-500">
              {data.contact.location} | {data.contact.phone} |{" "}
              {data.contact.email}
              {data.contact.github ? ` | ${data.contact.github}` : ""}
            </p>
          </div>

          {/* Profile Summary */}
          <div className="mt-2">
            <h2 className="text-[11pt] font-bold border-b border-gray-800 pb-0.5 mb-1 uppercase tracking-wider">
              Profile Summary
            </h2>
            <EditableText
              tag="p"
              value={data.profileSummary}
              onChange={(v) => onUpdate({ ...data, profileSummary: v })}
              className="text-[9.5pt] leading-snug"
            />
          </div>

          {/* Skills */}
          <div className="mt-2">
            <h2 className="text-[11pt] font-bold border-b border-gray-800 pb-0.5 mb-1 uppercase tracking-wider">
              Technical & Soft Skills
            </h2>
            <div className="text-[9pt] space-y-0.5">
              {(
                [
                  ["Databases", "databases"],
                  ["Programming", "programming"],
                  ["Visualisation", "visualisation"],
                  ["Tools", "tools"],
                  ["Soft Skills", "softSkills"],
                ] as const
              ).map(([label, key]) =>
                (data.skills?.[key] || []).length > 0 ? (
                  <div key={key} className="flex">
                    <span className="font-bold w-[90px] shrink-0">{label}:</span>
                    <EditableText
                      value={(data.skills?.[key] || []).join(", ")}
                      onChange={(v) =>
                        onUpdate({
                          ...data,
                          skills: {
                            ...(data.skills || {}),
                            [key]: v.split(",").map((s) => s.trim()).filter(Boolean),
                          },
                        })
                      }
                    />
                  </div>
                ) : null
              )}
            </div>
          </div>

          {/* Work Experience */}
          <div className="mt-2">
            <h2 className="text-[11pt] font-bold border-b border-gray-800 pb-0.5 mb-1 uppercase tracking-wider">
              Work Experience
            </h2>
            {(data.experience || []).map((exp, i) => (
              <div key={exp.id} className="mb-1.5">
                <div className="flex justify-between items-baseline">
                  <div className="flex gap-1 items-baseline">
                    <EditableText
                      tag="span"
                      value={`${exp.company} — ${exp.role}`}
                      onChange={(v) => {
                        const parts = v.split(" — ");
                        updateExp(i, "company", parts[0] || exp.company);
                        if (parts[1]) updateExp(i, "role", parts[1]);
                      }}
                      className="font-bold text-[10pt]"
                    />
                  </div>
                  <span className="text-[9pt] text-gray-500 shrink-0 ml-2">
                    {exp.dateRange}
                  </span>
                </div>
                <p className="text-[9pt] text-gray-500">{exp.location}</p>
                <ul className="ml-3 mt-0.5 space-y-0.5">
                  {exp.bullets.map((b, bi) => (
                    <li key={bi} className="flex gap-1 text-[9.5pt]">
                      <span className="shrink-0">&bull;</span>
                      <EditableText
                        value={b}
                        onChange={(v) => updateBullet(i, bi, v)}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Key Projects */}
          {data.keyProjects?.length > 0 && (
            <div className="mt-2">
              <h2 className="text-[11pt] font-bold border-b border-gray-800 pb-0.5 mb-1 uppercase tracking-wider">
                Key Projects
              </h2>
              {data.keyProjects.map((proj) => (
                <div key={proj.id} className="mb-1">
                  <EditableText
                    tag="p"
                    value={proj.title}
                    onChange={(v) =>
                      onUpdate({
                        ...data,
                        keyProjects: data.keyProjects.map((p) =>
                          p.id === proj.id ? { ...p, title: v } : p
                        ),
                      })
                    }
                    className="font-bold text-[10pt]"
                  />
                  <EditableText
                    tag="p"
                    value={proj.description}
                    onChange={(v) =>
                      onUpdate({
                        ...data,
                        keyProjects: data.keyProjects.map((p) =>
                          p.id === proj.id ? { ...p, description: v } : p
                        ),
                      })
                    }
                    className="text-[9.5pt]"
                  />
                  <p className="text-[9pt] text-gray-500">
                    Technologies: {proj.technologies.join(", ")}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Education */}
          <div className="mt-2">
            <h2 className="text-[11pt] font-bold border-b border-gray-800 pb-0.5 mb-1 uppercase tracking-wider">
              Education
            </h2>
            {(data.education || []).map((edu) => (
              <div key={edu.id} className="flex justify-between mb-1">
                <div>
                  <p className="font-bold text-[10pt]">{edu.degree}</p>
                  <p className="text-[9pt] text-gray-500">
                    {edu.institution}
                    {edu.gpa ? ` — ${edu.gpa}` : ""}
                  </p>
                </div>
                <span className="text-[9pt] text-gray-500 shrink-0">
                  {edu.year}
                </span>
              </div>
            ))}
          </div>

          {/* Certifications */}
          {data.certifications?.length > 0 && (
            <div className="mt-2">
              <h2 className="text-[11pt] font-bold border-b border-gray-800 pb-0.5 mb-1 uppercase tracking-wider">
                Certifications
              </h2>
              {data.certifications.map((cert) => (
                <p key={cert.id} className="text-[9.5pt]">
                  {cert.name}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── COVER LETTER VIEWER ──────────────────────────────────────────────────
function CoverLetterViewer({
  data,
  onUpdate,
}: {
  data: CoverLetterData;
  onUpdate: (d: CoverLetterData) => void;
}) {
  return (
    <div className="a4-page mx-auto" style={{ fontSize: "11pt", lineHeight: "1.5", padding: "25mm 25mm" }}>
      <p className="text-gray-500 mb-4">{data.date}</p>
      <p className="mb-4">{data.recipientLine}</p>
      <EditableText
        tag="p"
        value={data.openingParagraph}
        onChange={(v) => onUpdate({ ...data, openingParagraph: v })}
        className="mb-3 text-justify"
      />
      <EditableText
        tag="p"
        value={data.experienceParagraph}
        onChange={(v) => onUpdate({ ...data, experienceParagraph: v })}
        className="mb-3 text-justify"
      />
      <EditableText
        tag="p"
        value={data.skillsParagraph}
        onChange={(v) => onUpdate({ ...data, skillsParagraph: v })}
        className="mb-3 text-justify"
      />
      <EditableText
        tag="p"
        value={data.closingParagraph}
        onChange={(v) => onUpdate({ ...data, closingParagraph: v })}
        className="mb-3 text-justify"
      />
      <p className="mt-6">{data.signOff}</p>
      <p className="font-bold mt-1">{data.senderName}</p>
      <p className="text-gray-500 text-[10pt]">{data.senderContact}</p>
    </div>
  );
}

// ─── FLOATING CHATBOT PANEL ──────────────────────────────────────────────
function FloatingChatbot({
  documentType,
  onDocumentUpdate,
}: {
  documentType: "resume" | "cover_letter";
  onDocumentUpdate: (data: ResumeData | CoverLetterData) => void;
}) {
  const {
    chatHistory,
    addChatMessage,
    isChatStreaming,
    setChatStreaming,
    jdAnalysis,
    resumeData,
    coverLetterData,
  } = useWorkspaceStore();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [streamText, setStreamText] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  const currentDoc =
    documentType === "resume" ? resumeData : coverLetterData;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, streamText]);

  const suggestions =
    documentType === "resume"
      ? [
          "Make it more technical",
          "Emphasize Python skills",
          "Shorten bullet points",
          "Reorder experience",
        ]
      : [
          "Make it more enthusiastic",
          "Emphasize relevant experience",
          "Shorten the letter",
          "Add more specific achievements",
        ];

  const handleSend = useCallback(
    async (text: string) => {
      if (!text.trim() || !currentDoc || !jdAnalysis || isChatStreaming) return;

      const userMsg: ChatMessage = {
        id: nanoid(8),
        role: "user",
        content: text.trim(),
        timestamp: new Date().toISOString(),
        documentType,
      };
      addChatMessage(userMsg);
      setInput("");
      setChatStreaming(true);
      setStreamText("");

      try {
        const messages = [
          ...chatHistory.filter((m) => m.documentType === documentType),
          userMsg,
        ].map((m) => ({ id: m.id, role: m.role, content: m.content, timestamp: m.timestamp, documentType: m.documentType }));

        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: messages.map((m) => ({ ...m })),
            currentDocument: currentDoc,
            documentType,
            jdAnalysis,
          }),
        });

        if (!res.ok) {
          throw new Error("Chat request failed");
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error("No stream");

        const decoder = new TextDecoder();
        let fullText = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          fullText += decoder.decode(value, { stream: true });
          setStreamText(fullText);
        }

        // Try to extract JSON from the response
        const jsonMatch = fullText.match(/```json\s*\n?([\s\S]*?)\n?```/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[1].trim());
          onDocumentUpdate(parsed);
          const textBeforeJson = fullText
            .substring(0, fullText.indexOf("```json"))
            .trim();
          addChatMessage({
            id: nanoid(8),
            role: "assistant",
            content: textBeforeJson || "Done! I've updated the document.",
            timestamp: new Date().toISOString(),
            documentType,
          });
        } else {
          addChatMessage({
            id: nanoid(8),
            role: "assistant",
            content: fullText.trim(),
            timestamp: new Date().toISOString(),
            documentType,
          });
        }
      } catch (e) {
        addChatMessage({
          id: nanoid(8),
          role: "assistant",
          content: `Error: ${e instanceof Error ? e.message : "Something went wrong"}. Please try again.`,
          timestamp: new Date().toISOString(),
          documentType,
        });
      } finally {
        setChatStreaming(false);
        setStreamText("");
      }
    },
    [
      currentDoc,
      jdAnalysis,
      isChatStreaming,
      chatHistory,
      documentType,
      addChatMessage,
      setChatStreaming,
      onDocumentUpdate,
    ]
  );

  const filteredHistory = chatHistory.filter(
    (m) => m.documentType === documentType
  );

  return (
    <>
      {/* Floating toggle button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-accent text-white rounded-full shadow-[0_4px_20px_rgba(10,132,255,0.3)] hover:bg-accent-hover flex items-center justify-center transition-apple hover:scale-105"
          title="Open AI Assistant"
        >
          <MessageCircle size={24} />
        </button>
      )}

      {/* Floating chat panel */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[420px] max-h-[500px] glass-strong rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-accent text-white rounded-t-2xl">
            <div className="flex items-center gap-2">
              <MessageCircle size={16} />
              <span className="text-sm font-medium">
                AI Assistant — {documentType === "resume" ? "Resume" : "Cover Letter"}
              </span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-white/10 rounded-lg transition-apple"
            >
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-[200px] max-h-[300px]">
            {filteredHistory.length === 0 && !isChatStreaming && (
              <p className="text-sm text-text-tertiary text-center py-4">
                Ask me to modify the {documentType === "resume" ? "resume" : "cover letter"}
              </p>
            )}
            {filteredHistory.map((msg) => (
              <div
                key={msg.id}
                className={`text-sm ${
                  msg.role === "user" ? "text-right" : "text-left"
                }`}
              >
                <span
                  className={`inline-block px-3 py-1.5 rounded-lg max-w-[85%] ${
                    msg.role === "user"
                      ? "bg-accent text-white"
                      : "bg-secondary text-text-primary"
                  }`}
                >
                  {msg.content}
                </span>
              </div>
            ))}
            {isChatStreaming && (
              <div className="text-sm text-left">
                <span className="inline-block px-3 py-1.5 rounded-lg bg-secondary text-text-secondary">
                  <Loader2 size={12} className="inline animate-spin mr-1" />
                  Updating...
                </span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Suggestions */}
          <div className="px-4 pb-2 flex flex-wrap gap-1.5">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => handleSend(s)}
                disabled={isChatStreaming}
                className="text-xs px-2.5 py-1 rounded-full border border-border-strong text-text-secondary hover:bg-tertiary hover:text-text-primary disabled:opacity-40 transition-apple"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="px-4 py-3 border-t border-border flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend(input)}
              placeholder="Type your request..."
              disabled={isChatStreaming}
              className="flex-1 px-3 py-2 input-dark text-sm disabled:opacity-40"
            />
            <button
              onClick={() => handleSend(input)}
              disabled={!input.trim() || isChatStreaming}
              className="px-3 py-2 bg-accent text-white rounded-lg disabled:opacity-40 hover:bg-accent-hover transition-apple"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// ─── COMPLETION PAGE ──────────────────────────────────────────────────────
function CompletionPage({
  onEditResume,
  onEditCoverLetter,
  onDownloadResume,
  onDownloadCoverLetter,
  isDownloading,
  companyName,
  jobTitle,
}: {
  onEditResume: () => void;
  onEditCoverLetter: () => void;
  onDownloadResume: () => void;
  onDownloadCoverLetter: () => void;
  isDownloading: boolean;
  companyName: string;
  jobTitle: string;
}) {
  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <div className="max-w-lg w-full bg-elevated rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.4)] border border-border p-8 text-center">
        <div className="w-16 h-16 bg-green-surface rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-green text-3xl">&#10003;</span>
        </div>
        <h2 className="text-xl font-bold text-text-primary mb-1">
          Documents Ready
        </h2>
        <p className="text-sm text-text-secondary mb-6">
          Resume and cover letter for <strong className="text-text-primary">{companyName}</strong> — {jobTitle}
        </p>

        {/* Download buttons */}
        <div className="flex gap-3 justify-center mb-6">
          <button
            onClick={onDownloadResume}
            disabled={isDownloading}
            className="btn-primary px-5 py-2.5 text-sm"
          >
            {isDownloading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Download size={14} />
            )}
            Resume PDF
          </button>
          <button
            onClick={onDownloadCoverLetter}
            disabled={isDownloading}
            className="btn-primary px-5 py-2.5 text-sm"
          >
            {isDownloading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Download size={14} />
            )}
            Cover Letter PDF
          </button>
        </div>

        <div className="border-t border-border pt-5 flex flex-col gap-2">
          <div className="flex gap-3 justify-center">
            <button
              onClick={onEditResume}
              className="btn-secondary px-4 py-2 text-sm"
            >
              <Pencil size={14} /> Edit Resume
            </button>
            <button
              onClick={onEditCoverLetter}
              className="btn-secondary px-4 py-2 text-sm"
            >
              <Pencil size={14} /> Edit Cover Letter
            </button>
          </div>
          <div className="flex gap-3 justify-center mt-2">
            <Link
              href="/"
              className="btn-secondary px-4 py-2 text-sm"
            >
              <Home size={14} /> Home
            </Link>
            <Link
              href="/new"
              className="btn-primary px-4 py-2 text-sm"
            >
              <Plus size={14} /> New Application
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN WORKSPACE PAGE ──────────────────────────────────────────────────
export default function WorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const store = useWorkspaceStore();
  const [isDownloading, setIsDownloading] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [initialized, setInitialized] = useState(false);

  // Initialize workspace
  useEffect(() => {
    if (initialized) return;
    if (store.id === id) {
      setInitialized(true);
      if (store.jdAnalysis && !store.resumeData && store.isGenerating) {
        generateResume();
      }
      return;
    }
    const loaded = store.loadExisting(id);
    if (!loaded) {
      router.push("/");
      return;
    }
    setInitialized(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function generateResume() {
    if (!store.jdAnalysis) return;
    store.setGenerating(true);
    try {
      const res = await fetch("/api/generate-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jdAnalysis: store.jdAnalysis }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      store.setResumeData(data);
      store.save();
    } catch (e) {
      console.error("Resume generation failed:", e);
      store.setGenerating(false);
    }
  }

  async function generateCoverLetter() {
    if (!store.jdAnalysis || !store.resumeData) return;
    store.setGenerating(true);
    store.setStep("cover_letter_editing");
    try {
      const res = await fetch("/api/generate-cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jdAnalysis: store.jdAnalysis,
          resumeData: store.resumeData,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      store.setCoverLetterData(data);
      store.save();
    } catch (e) {
      console.error("Cover letter generation failed:", e);
      store.setGenerating(false);
    }
  }

  async function handleDownloadPDF(docType: "resume" | "cover_letter") {
    const docData =
      docType === "resume" ? store.resumeData : store.coverLetterData;
    if (!docData) return;

    setIsDownloading(true);
    try {
      const res = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentData: docData,
          documentType: docType,
          companyName: store.jdAnalysis?.companyName,
          jobTitle: store.jdAnalysis?.jobTitle,
        }),
      });

      if (!res.ok) throw new Error("PDF generation failed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download =
        res.headers.get("Content-Disposition")?.match(/filename="(.+)"/)?.[1] ||
        `${docType}_TenzinYangzom.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Download failed:", e);
      alert("PDF download failed. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  }

  const isResumeStep = store.step === "resume_editing";
  const isCLStep = store.step === "cover_letter_editing";
  const isComplete = store.step === "complete";

  if (!initialized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 size={24} className="animate-spin text-text-tertiary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Toolbar */}
      <div className="border-b border-border glass px-6 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="text-text-secondary hover:text-text-primary transition-apple"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <p className="font-semibold text-sm text-text-primary">
              {store.jdAnalysis?.companyName} — {store.jdAnalysis?.jobTitle}
            </p>
            <p className="text-xs text-text-tertiary">
              {store.jdAnalysis && roleTypeLabel(store.jdAnalysis.roleType)}
            </p>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => store.setStep("resume_editing")}
            className={`px-2 py-0.5 rounded cursor-pointer transition-apple ${
              isResumeStep
                ? "bg-accent-surface text-accent font-medium"
                : "text-text-tertiary hover:text-text-secondary"
            }`}
          >
            Resume
          </button>
          <ChevronRight size={14} className="text-text-tertiary" />
          <button
            onClick={() => {
              if (store.coverLetterData) store.setStep("cover_letter_editing");
            }}
            disabled={!store.coverLetterData}
            className={`px-2 py-0.5 rounded cursor-pointer disabled:cursor-not-allowed transition-apple ${
              isCLStep
                ? "bg-accent-surface text-accent font-medium"
                : "text-text-tertiary hover:text-text-secondary disabled:text-text-tertiary disabled:opacity-40"
            }`}
          >
            Cover Letter
          </button>
          <ChevronRight size={14} className="text-text-tertiary" />
          <button
            onClick={() => {
              if (store.coverLetterData) store.setStep("complete");
            }}
            disabled={!store.coverLetterData}
            className={`px-2 py-0.5 rounded cursor-pointer disabled:cursor-not-allowed transition-apple ${
              isComplete
                ? "bg-green-surface text-green font-medium"
                : "text-text-tertiary hover:text-text-secondary disabled:text-text-tertiary disabled:opacity-40"
            }`}
          >
            Download
          </button>
        </div>

        <div className="flex items-center gap-2">
          {!isComplete && (
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="p-2 text-text-tertiary hover:text-text-secondary rounded transition-apple"
              title={showSidebar ? "Hide JD sidebar" : "Show JD sidebar"}
            >
              {showSidebar ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          )}
          <button
            onClick={() => {
              store.save();
              alert("Saved!");
            }}
            className="btn-secondary px-3 py-1.5 text-sm"
          >
            <Save size={14} /> Save
          </button>
          {!isComplete && (
            <button
              onClick={() =>
                handleDownloadPDF(isResumeStep ? "resume" : "cover_letter")
              }
              disabled={
                isDownloading ||
                (isResumeStep ? !store.resumeData : !store.coverLetterData)
              }
              className="btn-primary px-3 py-1.5 text-sm"
            >
              {isDownloading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Download size={14} />
              )}
              Download PDF
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Document Area */}
        <div className="flex-1 overflow-y-auto p-6 pb-24">
          {/* Loading State */}
          {store.isGenerating && (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 size={32} className="animate-spin text-accent mb-4" />
              <p className="text-sm text-text-secondary">
                {isResumeStep
                  ? "Generating tailored resume..."
                  : "Generating cover letter..."}
              </p>
            </div>
          )}

          {/* Resume Editor */}
          {isResumeStep && store.resumeData && !store.isGenerating && (
            <div className="space-y-4">
              <div className="flex justify-center">
                <div style={{ zoom: 0.75 }}>
                  <ResumeViewer
                    data={store.resumeData}
                    onUpdate={(d) => {
                      store.setResumeData(d);
                    }}
                  />
                </div>
              </div>

              {/* Next Step Button */}
              <div className="flex justify-center">
                <button
                  onClick={generateCoverLetter}
                  className="btn-primary px-6 py-2.5 text-sm"
                >
                  Next: Generate Cover Letter <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* Cover Letter Editor */}
          {isCLStep && store.coverLetterData && !store.isGenerating && (
            <div className="space-y-4">
              <div className="flex justify-center">
                <div style={{ zoom: 0.75 }}>
                  <CoverLetterViewer
                    data={store.coverLetterData}
                    onUpdate={(d) => {
                      store.setCoverLetterData(d);
                    }}
                  />
                </div>
              </div>

              {/* Navigation buttons */}
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => store.setStep("resume_editing")}
                  className="btn-secondary px-4 py-2 text-sm"
                >
                  <ArrowLeft size={14} /> Back to Resume
                </button>
                <button
                  onClick={() => {
                    store.setStep("complete");
                    store.save();
                  }}
                  className="btn-primary px-6 py-2.5 text-sm"
                >
                  Finish & Download <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* Completion Page */}
          {isComplete && store.resumeData && (
            <CompletionPage
              companyName={store.jdAnalysis?.companyName || ""}
              jobTitle={store.jdAnalysis?.jobTitle || ""}
              isDownloading={isDownloading}
              onDownloadResume={() => handleDownloadPDF("resume")}
              onDownloadCoverLetter={() => handleDownloadPDF("cover_letter")}
              onEditResume={() => store.setStep("resume_editing")}
              onEditCoverLetter={() => store.setStep("cover_letter_editing")}
            />
          )}
        </div>

        {/* JD Sidebar */}
        {showSidebar && !isComplete && store.jdAnalysis && (
          <div className="w-80 border-l border-border bg-elevated overflow-y-auto p-4 shrink-0">
            <h3 className="font-semibold text-sm mb-3 text-text-primary">Job Description</h3>

            <div className="space-y-3 text-sm">
              <div>
                <span className="text-xs text-text-tertiary uppercase tracking-wider">
                  Matched Skills
                </span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {store.jdAnalysis.matchedSkills.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 bg-green-surface text-green rounded text-xs"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {store.jdAnalysis.keyExpectations.length > 0 && (
                <div>
                  <span className="text-xs text-text-tertiary uppercase tracking-wider">
                    Key Expectations
                  </span>
                  <ul className="mt-1 space-y-1 text-xs text-text-secondary">
                    {store.jdAnalysis.keyExpectations.map((e, i) => (
                      <li key={i}>&bull; {e}</li>
                    ))}
                  </ul>
                </div>
              )}

              {store.jdAnalysis.toneKeywords.length > 0 && (
                <div>
                  <span className="text-xs text-text-tertiary uppercase tracking-wider">
                    Tone Keywords
                  </span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {store.jdAnalysis.toneKeywords.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 bg-purple-surface text-purple rounded text-xs"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <span className="text-xs text-text-tertiary uppercase tracking-wider">
                  Full JD
                </span>
                <pre className="mt-1 text-xs text-text-secondary whitespace-pre-wrap max-h-96 overflow-y-auto bg-secondary p-2 rounded">
                  {store.jdAnalysis.rawText.slice(0, 3000)}
                  {store.jdAnalysis.rawText.length > 3000 && "..."}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Floating Chatbot — shown on resume and cover letter editing steps */}
      {(isResumeStep || isCLStep) && !store.isGenerating && (
        <FloatingChatbot
          documentType={isResumeStep ? "resume" : "cover_letter"}
          onDocumentUpdate={(d) => {
            if (isResumeStep) {
              store.setResumeData(d as ResumeData);
            } else {
              store.setCoverLetterData(d as CoverLetterData);
            }
            store.save();
          }}
        />
      )}
    </div>
  );
}
