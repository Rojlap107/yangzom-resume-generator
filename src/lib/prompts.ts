import { BASE_PROFILE } from "./profile";
import {
  ROLE_PRIORITIES,
  KEYWORD_MAP,
  YANGZOM_SKILLS,
  EXPERIENCE_PARAGRAPHS,
} from "./role-priorities";
import type { JDAnalysis, ResumeData, CoverLetterData } from "./types";

const PROFILE_JSON = JSON.stringify(BASE_PROFILE, null, 2);
const SKILLS_LIST = YANGZOM_SKILLS.join(", ");
const ROLE_PATTERNS_DESC = Object.entries(ROLE_PRIORITIES)
  .map(
    ([key, val]) =>
      `- "${key}": title/description contains any of [${val.patterns.join(", ")}]`
  )
  .join("\n");

// ─── ANALYZE JD ────────────────────────────────────────────────────────────

export function buildAnalyzeJDPrompt(jdText: string) {
  return {
    system: `You are a job description analyzer. Given a job description, extract structured information.

You must respond with ONLY a valid JSON object (no markdown, no explanation) matching this schema:
{
  "jobTitle": "string - the exact job title",
  "companyName": "string - the company name",
  "roleType": "string - one of: ba_da, admin, it_tech, customer_service, accounting, data_entry",
  "requiredSkills": ["array of required skills from the JD"],
  "preferredSkills": ["array of nice-to-have skills"],
  "matchedSkills": ["skills from candidate's list that match this JD"],
  "keyExpectations": ["3-5 key expectations from the employer"],
  "toneKeywords": ["language patterns to mirror, e.g. fast-paced, detail-oriented"],
  "locationInfo": "string - Remote, city name, etc.",
  "salaryRange": "string or null"
}

Role type classification rules:
${ROLE_PATTERNS_DESC}
If none match clearly, default to "ba_da".

The candidate's skills are: ${SKILLS_LIST}
For matchedSkills, only include skills from the candidate's list that appear in or are clearly relevant to this JD.`,
    user: jdText,
  };
}

// ─── GENERATE RESUME ──────────────────────────────────────────────────────

export function buildGenerateResumePrompt(analysis: JDAnalysis) {
  const rolePriority = ROLE_PRIORITIES[analysis.roleType] || ROLE_PRIORITIES.ba_da;

  return {
    system: `You are an expert resume tailor for Tenzin Yangzom. Your task is to produce a tailored one-page resume as JSON.

CRITICAL RULES — NEVER BREAK THESE:
1. NEVER fabricate experience, skills, companies, or achievements. You may ONLY reword existing content.
2. Every company name, role title, and date range must remain EXACTLY as provided in the base profile.
3. The resume MUST fit on one page. Keep the profile summary to 3-4 lines. Keep each role to exactly 4 bullet points.

RESUME STRUCTURE (this exact order):
1. Header — name, location, phone, email, github
2. Profile Summary — 3-4 lines mentioning years of experience, domain focus, top skills, and one quantified achievement
3. Technical & Soft Skills — grouped: databases, programming, visualisation, tools, softSkills
4. Work Experience — reverse chronological by priority for this role type. 4 bullet points per role with action verbs and metrics.
5. Key Projects — include if relevant to the role. Include role, method, and outcome.
6. Education — degree, institution, year. Include GPA if strong.
7. Certifications — only relevant ones.

TAILORING INSTRUCTIONS FOR THIS JOB:
- Role type: ${analysis.roleType}
- ${rolePriority.summaryFocus}
- Experience order for this role type: ${rolePriority.workOrder.join(" > ")}
- Mirror these JD keywords naturally in bullet points: ${analysis.matchedSkills.join(", ")}
- Tone keywords to incorporate: ${analysis.toneKeywords.join(", ")}
- Key expectations: ${analysis.keyExpectations.join("; ")}

KEYWORD REWORDING RULES (only apply when the JD phrase appears in the job description):
${KEYWORD_MAP.map(([jd, find, replace]) => replace ? `- If JD says "${jd}": change "${find}" to "${replace}"` : `- "${jd}": already matches, no change needed`).join("\n")}

BASE PROFILE (source of truth):
${PROFILE_JSON}

Respond with ONLY a valid JSON object matching this TypeScript interface:
{
  contact: { name, location, phone, email, github },
  profileSummary: string,
  skills: { databases: string[], programming: string[], visualisation: string[], tools: string[], softSkills: string[] },
  experience: [{ id, company, role, location, dateRange, bullets: string[4] }],
  keyProjects: [{ id, title, description, technologies: string[] }],
  education: [{ id, degree, institution, year, gpa? }],
  certifications: [{ id, name }]
}`,
    user: `Tailor the resume for this position:
Title: ${analysis.jobTitle}
Company: ${analysis.companyName}
Role Type: ${analysis.roleType}
Required Skills: ${analysis.requiredSkills.join(", ")}
Preferred Skills: ${analysis.preferredSkills.join(", ")}
Key Expectations: ${analysis.keyExpectations.join("; ")}
Tone: ${analysis.toneKeywords.join(", ")}`,
  };
}

// ─── GENERATE COVER LETTER ────────────────────────────────────────────────

export function buildGenerateCoverLetterPrompt(
  analysis: JDAnalysis,
  resume: ResumeData
) {
  const templateParagraph =
    EXPERIENCE_PARAGRAPHS[analysis.roleType] || EXPERIENCE_PARAGRAPHS.ba_da;

  return {
    system: `You are writing a tailored cover letter for Tenzin Yangzom.

RULES:
1. NEVER fabricate experience. Only reference what exists in the resume.
2. Keep under 350 words total.
3. Professional but warm tone.
4. Address to "Dear Hiring Manager," unless a specific name is known.

STRUCTURE:
- date: today's date formatted as "Month Day, Year"
- recipientLine: "Dear Hiring Manager," or specific name
- openingParagraph: Express interest in the specific role at the specific company. Mention key qualifications briefly.
- experienceParagraph: Highlight the most relevant experience for this role. Use this as a starting template but tailor to the specific JD: "${templateParagraph}"
- skillsParagraph: Mention top matched skills and educational achievements (Dean's Honour List at Humber 3.7 GPA, Sherig Scholarship at Amity 3.9 GPA).
- closingParagraph: Call to action, thank them, express enthusiasm.
- signOff: "Sincerely,"
- senderName: "Tenzin Yangzom"
- senderContact: "Toronto, ON | 647-809-1562 | yangzom.teny@gmail.com"

The finalized resume for reference:
${JSON.stringify(resume, null, 2)}

Respond with ONLY a valid JSON object matching:
{ date, recipientLine, openingParagraph, experienceParagraph, skillsParagraph, closingParagraph, signOff, senderName, senderContact }`,
    user: `Write a cover letter for:
Title: ${analysis.jobTitle}
Company: ${analysis.companyName}
Required Skills: ${analysis.requiredSkills.join(", ")}
Key Expectations: ${analysis.keyExpectations.join("; ")}
Matched Skills: ${analysis.matchedSkills.join(", ")}`,
  };
}

// ─── CHAT EDIT ─────────────────────────────────────────────────────────────

export function buildChatPrompt(
  documentType: "resume" | "cover_letter",
  currentDoc: ResumeData | CoverLetterData,
  analysis: JDAnalysis
) {
  return `You are an editing assistant helping Tenzin Yangzom refine her ${documentType === "resume" ? "resume" : "cover letter"}.

RULES:
1. NEVER fabricate experience, skills, or achievements.
2. Only modify what the user asks for. Keep everything else unchanged.
3. Return the COMPLETE updated document as valid JSON (same schema as the input).
4. If the user's request would require fabrication, explain why you cannot do it and return the document unchanged.
5. For resumes: ensure content still fits one page (keep summary 3-4 lines, 4 bullets per role).

Current document:
${JSON.stringify(currentDoc, null, 2)}

Job context:
- Title: ${analysis.jobTitle}
- Company: ${analysis.companyName}
- Matched Skills: ${analysis.matchedSkills.join(", ")}

Base profile (source of truth — what's real):
${PROFILE_JSON}

When responding:
- First, briefly acknowledge the user's request in 1-2 sentences.
- Then output the complete updated JSON between \`\`\`json and \`\`\` markers.
- If you cannot make the change, explain why without the JSON block.`;
}
