"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, FileText, Trash2 } from "lucide-react";
import { listDocuments, deleteDocument } from "@/lib/storage";
import { formatDate, roleTypeLabel } from "@/lib/utils";
import type { DocumentIndexEntry } from "@/lib/types";

export default function HomePage() {
  const [docs, setDocs] = useState<DocumentIndexEntry[]>([]);

  useEffect(() => {
    setDocs(listDocuments());
  }, []);

  const handleDelete = (id: string) => {
    if (!confirm("Delete this application? This cannot be undone.")) return;
    deleteDocument(id);
    setDocs(listDocuments());
  };

  return (
    <main className="max-w-5xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Yangzom Resume Generator
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            AI-tailored resumes and cover letters
          </p>
        </div>
        <Link
          href="/new"
          className="btn-primary px-5 py-2.5 text-sm"
        >
          <Plus size={16} />
          New Application
        </Link>
      </div>

      {docs.length === 0 ? (
        <div className="text-center py-20">
          <FileText size={48} className="mx-auto mb-4 text-text-tertiary opacity-30" />
          <p className="text-lg text-text-secondary">No applications yet</p>
          <p className="text-sm mt-1 text-text-tertiary">
            Click &quot;New Application&quot; to get started
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="card-glass p-5 relative group"
            >
              <Link href={`/workspace/${doc.id}`} className="block">
                <div className="text-xs font-medium text-accent bg-accent-surface rounded-md px-2 py-0.5 inline-block mb-2">
                  {roleTypeLabel(doc.roleType)}
                </div>
                <h3 className="font-semibold text-sm truncate text-text-primary">
                  {doc.companyName}
                </h3>
                <p className="text-sm text-text-secondary truncate">
                  {doc.jobTitle}
                </p>
                <p className="text-xs text-text-tertiary mt-2">
                  {formatDate(doc.createdAt)}
                </p>
              </Link>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  handleDelete(doc.id);
                }}
                className="absolute top-3 right-3 p-1.5 rounded-lg text-text-tertiary hover:text-red hover:bg-red-surface opacity-0 group-hover:opacity-100 transition-apple"
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
