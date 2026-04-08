import { create } from "zustand";
import type {
  WorkspaceStep,
  JDAnalysis,
  ResumeData,
  CoverLetterData,
  ChatMessage,
  SavedDocumentPair,
} from "@/lib/types";
import { saveDocument, loadDocument } from "@/lib/storage";

interface WorkspaceState {
  id: string | null;
  step: WorkspaceStep;
  jdAnalysis: JDAnalysis | null;
  resumeData: ResumeData | null;
  coverLetterData: CoverLetterData | null;
  chatHistory: ChatMessage[];
  isGenerating: boolean;
  isChatStreaming: boolean;

  // Actions
  initNew: (id: string, analysis: JDAnalysis) => void;
  loadExisting: (id: string) => boolean;
  setStep: (step: WorkspaceStep) => void;
  setResumeData: (data: ResumeData) => void;
  setCoverLetterData: (data: CoverLetterData) => void;
  updateResumeData: (updater: (prev: ResumeData) => ResumeData) => void;
  updateCoverLetterData: (
    updater: (prev: CoverLetterData) => CoverLetterData
  ) => void;
  addChatMessage: (msg: ChatMessage) => void;
  setGenerating: (v: boolean) => void;
  setChatStreaming: (v: boolean) => void;
  save: () => void;
  reset: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  id: null,
  step: "analyzing",
  jdAnalysis: null,
  resumeData: null,
  coverLetterData: null,
  chatHistory: [],
  isGenerating: false,
  isChatStreaming: false,

  initNew: (id, analysis) => {
    set({
      id,
      step: "resume_editing",
      jdAnalysis: analysis,
      resumeData: null,
      coverLetterData: null,
      chatHistory: [],
      isGenerating: true,
      isChatStreaming: false,
    });
  },

  loadExisting: (id) => {
    const doc = loadDocument(id);
    if (!doc) return false;
    set({
      id: doc.id,
      step: doc.coverLetterData ? "cover_letter_editing" : "resume_editing",
      jdAnalysis: doc.jdAnalysis,
      resumeData: doc.resumeData,
      coverLetterData: doc.coverLetterData,
      chatHistory: doc.chatHistory,
      isGenerating: false,
      isChatStreaming: false,
    });
    return true;
  },

  setStep: (step) => set({ step }),

  setResumeData: (data) => set({ resumeData: data, isGenerating: false }),

  setCoverLetterData: (data) =>
    set({ coverLetterData: data, isGenerating: false }),

  updateResumeData: (updater) => {
    const { resumeData } = get();
    if (resumeData) {
      set({ resumeData: updater(resumeData) });
    }
  },

  updateCoverLetterData: (updater) => {
    const { coverLetterData } = get();
    if (coverLetterData) {
      set({ coverLetterData: updater(coverLetterData) });
    }
  },

  addChatMessage: (msg) =>
    set((s) => ({ chatHistory: [...s.chatHistory, msg] })),

  setGenerating: (v) => set({ isGenerating: v }),
  setChatStreaming: (v) => set({ isChatStreaming: v }),

  save: () => {
    const s = get();
    if (!s.id || !s.jdAnalysis || !s.resumeData) return;
    const now = new Date().toISOString();
    const pair: SavedDocumentPair = {
      id: s.id,
      createdAt:
        loadDocument(s.id)?.createdAt || now,
      updatedAt: now,
      companyName: s.jdAnalysis.companyName,
      jobTitle: s.jdAnalysis.jobTitle,
      roleType: s.jdAnalysis.roleType,
      jdAnalysis: s.jdAnalysis,
      resumeData: s.resumeData,
      coverLetterData: s.coverLetterData,
      chatHistory: s.chatHistory,
    };
    saveDocument(pair);
  },

  reset: () =>
    set({
      id: null,
      step: "analyzing",
      jdAnalysis: null,
      resumeData: null,
      coverLetterData: null,
      chatHistory: [],
      isGenerating: false,
      isChatStreaming: false,
    }),
}));
