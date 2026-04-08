import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { documentData, documentType, companyName, jobTitle } =
      await req.json();

    if (!documentData || !documentType) {
      return NextResponse.json(
        { error: "documentData and documentType are required" },
        { status: 400 }
      );
    }

    // Dynamic import to avoid SSR issues
    const { renderToBuffer } = await import("@react-pdf/renderer");
    const React = (await import("react")).default;

    let doc;
    if (documentType === "resume") {
      const { ResumePDF } = await import("@/components/pdf/resume-pdf");
      doc = React.createElement(ResumePDF, { data: documentData });
    } else {
      const { CoverLetterPDF } = await import(
        "@/components/pdf/cover-letter-pdf"
      );
      doc = React.createElement(CoverLetterPDF, { data: documentData });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const buffer = await renderToBuffer(doc as any);

    const prefix =
      documentType === "resume" ? "Resume" : "CoverLetter";
    const safeName = (companyName || "Company")
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "_");
    const safeTitle = (jobTitle || "Role")
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "_");
    const filename = `${prefix}_TenzinYangzom_${safeName}_${safeTitle}.pdf`;

    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
