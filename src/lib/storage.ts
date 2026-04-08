import type { SavedDocumentPair, DocumentIndexEntry } from "./types";

const PREFIX = "yangzom-resume";
const INDEX_KEY = `${PREFIX}:document-index`;
const DOC_KEY = (id: string) => `${PREFIX}:documents:${id}`;

export function listDocuments(): DocumentIndexEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(INDEX_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function loadDocument(id: string): SavedDocumentPair | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DOC_KEY(id));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveDocument(pair: SavedDocumentPair): void {
  if (typeof window === "undefined") return;

  localStorage.setItem(DOC_KEY(pair.id), JSON.stringify(pair));

  const index = listDocuments();
  const existing = index.findIndex((e) => e.id === pair.id);
  const entry: DocumentIndexEntry = {
    id: pair.id,
    companyName: pair.companyName,
    jobTitle: pair.jobTitle,
    roleType: pair.roleType,
    createdAt: pair.createdAt,
    updatedAt: pair.updatedAt,
  };

  if (existing >= 0) {
    index[existing] = entry;
  } else {
    index.unshift(entry);
  }

  localStorage.setItem(INDEX_KEY, JSON.stringify(index));
}

export function deleteDocument(id: string): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(DOC_KEY(id));
  const index = listDocuments().filter((e) => e.id !== id);
  localStorage.setItem(INDEX_KEY, JSON.stringify(index));
}
