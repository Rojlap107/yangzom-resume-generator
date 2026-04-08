"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { nanoid } from "nanoid";
import {
  FileText,
  Upload,
  Link as LinkIcon,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { roleTypeLabel } from "@/lib/utils";
import type { JDAnalysis } from "@/lib/types";
import { useWorkspaceStore } from "@/store/workspace-store";

type Tab = "paste" | "upload" | "url";

export default function NewApplicationPage() {
  const router = useRouter();
  const initNew = useWorkspaceStore((s) => s.initNew);

  const [tab, setTab] = useState<Tab>("paste");
  const [jdText, setJdText] = useState("");
  const [url, setUrl] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<JDAnalysis | null>(null);
  const [error, setError] = useState("");

  const hasText = jdText.trim().length > 50;

  async function handleFetchURL() {
    if (!url.trim()) return;
    setIsExtracting(true);
    setError("");
    try {
      const res = await fetch("/api/fetch-jd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch");
      setJdText(data.text);
      setTab("paste");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch URL");
    } finally {
      setIsExtracting(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsExtracting(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/parse-file", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to parse file");
      setJdText(data.text);
      setTab("paste");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to parse file");
    } finally {
      setIsExtracting(false);
    }
  }

  async function handleAnalyze() {
    if (!hasText) return;
    setIsAnalyzing(true);
    setError("");
    try {
      const res = await fetch("/api/analyze-jd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: jdText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setAnalysis(data as JDAnalysis);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleGenerate() {
    if (!analysis) return;
    const id = nanoid(10);
    initNew(id, analysis);
    router.push(`/workspace/${id}`);
  }

  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-6 transition-apple"
      >
        <ArrowLeft size={14} /> Back
      </Link>

      <h1 className="text-xl font-bold mb-1 text-text-primary">New Application</h1>
      <p className="text-sm text-text-secondary mb-6">
        Provide the job description to generate a tailored resume and cover
        letter.
      </p>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 bg-secondary rounded-xl p-1 w-fit">
        {(
          [
            ["paste", FileText, "Paste Text"],
            ["upload", Upload, "Upload File"],
            ["url", LinkIcon, "From URL"],
          ] as const
        ).map(([key, Icon, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-apple ${
              tab === key
                ? "bg-tertiary font-medium text-text-primary"
                : "text-text-tertiary hover:text-text-secondary"
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mb-4">
        {tab === "paste" && (
          <textarea
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder="Paste the full job description here..."
            className="w-full h-64 p-4 input-dark text-sm resize-y"
          />
        )}

        {tab === "upload" && (
          <div className="border-2 border-dashed border-border-strong rounded-xl p-10 text-center">
            <Upload size={32} className="mx-auto mb-3 text-text-tertiary" />
            <p className="text-sm text-text-secondary mb-3">
              Upload a PDF, DOCX, or TXT file
            </p>
            <label className="btn-secondary px-4 py-2 text-sm cursor-pointer">
              <Upload size={14} />
              Choose File
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        )}

        {tab === "url" && (
          <div className="flex gap-2">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://weworkremotely.com/remote-jobs/..."
              className="flex-1 px-4 py-2 input-dark text-sm"
            />
            <button
              onClick={handleFetchURL}
              disabled={!url.trim() || isExtracting}
              className="btn-primary px-4 py-2 text-sm"
            >
              {isExtracting ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                "Fetch"
              )}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="text-sm text-red bg-red-surface px-4 py-2 rounded-xl mb-4">
          {error}
        </div>
      )}

      {isExtracting && (
        <div className="flex items-center gap-2 text-sm text-text-secondary mb-4">
          <Loader2 size={14} className="animate-spin" /> Extracting text...
        </div>
      )}

      {/* Analyze Button */}
      {!analysis && (
        <button
          onClick={handleAnalyze}
          disabled={!hasText || isAnalyzing}
          className="w-full py-2.5 btn-primary text-sm"
        >
          {isAnalyzing ? (
            <>
              <Loader2 size={14} className="animate-spin" /> Analyzing job
              description...
            </>
          ) : (
            "Analyze Job Description"
          )}
        </button>
      )}

      {/* Analysis Preview */}
      {analysis && (
        <div className="bg-elevated border border-border rounded-2xl p-6 mt-4">
          <h2 className="font-semibold text-sm mb-3 flex items-center gap-2 text-text-primary">
            <CheckCircle2 size={16} className="text-green" />
            Analysis Complete
          </h2>

          <div className="grid grid-cols-2 gap-3 text-sm mb-4">
            <div>
              <span className="text-text-tertiary">Job Title</span>
              <p className="font-medium text-text-primary">{analysis.jobTitle}</p>
            </div>
            <div>
              <span className="text-text-tertiary">Company</span>
              <p className="font-medium text-text-primary flex items-center gap-1">
                <Briefcase size={12} /> {analysis.companyName}
              </p>
            </div>
            <div>
              <span className="text-text-tertiary">Role Type</span>
              <p className="font-medium text-text-primary">
                {roleTypeLabel(analysis.roleType)}
              </p>
            </div>
            <div>
              <span className="text-text-tertiary">Location</span>
              <p className="font-medium text-text-primary flex items-center gap-1">
                <MapPin size={12} /> {analysis.locationInfo}
              </p>
            </div>
          </div>

          {analysis.matchedSkills.length > 0 && (
            <div className="mb-3">
              <span className="text-xs text-text-tertiary uppercase tracking-wider">
                Matched Skills
              </span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {analysis.matchedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2 py-0.5 bg-green-surface text-green rounded-md text-xs"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {analysis.keyExpectations.length > 0 && (
            <div className="mb-4">
              <span className="text-xs text-text-tertiary uppercase tracking-wider">
                Key Expectations
              </span>
              <ul className="mt-1 space-y-1">
                {analysis.keyExpectations.map((exp, i) => (
                  <li key={i} className="text-sm text-text-secondary">
                    &bull; {exp}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            onClick={handleGenerate}
            className="w-full py-2.5 btn-primary text-sm"
          >
            Generate Resume <ArrowRight size={14} />
          </button>
        </div>
      )}
    </main>
  );
}
