import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { ResumeData } from "@/lib/types";

const s = StyleSheet.create({
  page: {
    padding: "12mm 16mm",
    fontFamily: "Helvetica",
    fontSize: 9.5,
    lineHeight: 1.35,
    color: "#1a1a1a",
  },
  name: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
    marginBottom: 2,
  },
  contactLine: {
    fontSize: 9,
    textAlign: "center",
    color: "#444",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    borderBottomWidth: 1,
    borderBottomColor: "#333",
    paddingBottom: 2,
    marginTop: 8,
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  summary: {
    marginBottom: 2,
  },
  skillRow: {
    flexDirection: "row",
    marginBottom: 2,
  },
  skillLabel: {
    fontFamily: "Helvetica-Bold",
    width: 100,
  },
  skillValue: {
    flex: 1,
  },
  expHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 5,
    marginBottom: 1,
  },
  expCompanyRole: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
  },
  expDate: {
    fontSize: 9,
    color: "#444",
  },
  expLocation: {
    fontSize: 9,
    color: "#555",
    marginBottom: 2,
  },
  bullet: {
    flexDirection: "row",
    marginLeft: 10,
    marginBottom: 1.5,
    paddingRight: 5,
  },
  bulletDot: {
    width: 8,
    fontSize: 9,
  },
  bulletText: {
    flex: 1,
  },
  projTitle: {
    fontFamily: "Helvetica-Bold",
    marginTop: 4,
    marginBottom: 1,
  },
  projDesc: {
    marginBottom: 1,
  },
  projTech: {
    fontSize: 9,
    color: "#555",
    marginBottom: 2,
  },
  eduRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  eduDegree: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
  },
  eduDetail: {
    fontSize: 9,
    color: "#444",
  },
  certText: {
    marginBottom: 2,
  },
});

export function ResumePDF({ data }: { data: ResumeData }) {
  const c = data.contact;

  return (
    <Document>
      <Page size="A4" style={s.page}>
        {/* Header */}
        <Text style={s.name}>{c.name}</Text>
        <Text style={s.contactLine}>
          {c.location} | {c.phone} | {c.email}
          {c.github ? ` | ${c.github}` : ""}
        </Text>

        {/* Profile Summary */}
        <Text style={s.sectionTitle}>Profile Summary</Text>
        <Text style={s.summary}>{data.profileSummary}</Text>

        {/* Skills */}
        <Text style={s.sectionTitle}>Technical & Soft Skills</Text>
        {(data.skills?.databases?.length ?? 0) > 0 && (
          <View style={s.skillRow}>
            <Text style={s.skillLabel}>Databases:</Text>
            <Text style={s.skillValue}>
              {data.skills.databases.join(", ")}
            </Text>
          </View>
        )}
        {(data.skills?.programming?.length ?? 0) > 0 && (
          <View style={s.skillRow}>
            <Text style={s.skillLabel}>Programming:</Text>
            <Text style={s.skillValue}>
              {data.skills.programming.join(", ")}
            </Text>
          </View>
        )}
        {(data.skills?.visualisation?.length ?? 0) > 0 && (
          <View style={s.skillRow}>
            <Text style={s.skillLabel}>Visualisation:</Text>
            <Text style={s.skillValue}>
              {data.skills.visualisation.join(", ")}
            </Text>
          </View>
        )}
        {(data.skills?.tools?.length ?? 0) > 0 && (
          <View style={s.skillRow}>
            <Text style={s.skillLabel}>Tools:</Text>
            <Text style={s.skillValue}>
              {data.skills.tools.join(", ")}
            </Text>
          </View>
        )}
        {(data.skills?.softSkills?.length ?? 0) > 0 && (
          <View style={s.skillRow}>
            <Text style={s.skillLabel}>Soft Skills:</Text>
            <Text style={s.skillValue}>
              {data.skills.softSkills.join(", ")}
            </Text>
          </View>
        )}

        {/* Work Experience */}
        <Text style={s.sectionTitle}>Work Experience</Text>
        {data.experience.map((exp) => (
          <View key={exp.id} wrap={false}>
            <View style={s.expHeader}>
              <Text style={s.expCompanyRole}>
                {exp.company} — {exp.role}
              </Text>
              <Text style={s.expDate}>{exp.dateRange}</Text>
            </View>
            <Text style={s.expLocation}>{exp.location}</Text>
            {exp.bullets.map((b, i) => (
              <View key={i} style={s.bullet}>
                <Text style={s.bulletDot}>•</Text>
                <Text style={s.bulletText}>{b}</Text>
              </View>
            ))}
          </View>
        ))}

        {/* Key Projects */}
        {(data.keyProjects?.length ?? 0) > 0 && (
          <>
            <Text style={s.sectionTitle}>Key Projects</Text>
            {data.keyProjects.map((proj) => (
              <View key={proj.id} wrap={false}>
                <Text style={s.projTitle}>{proj.title}</Text>
                <Text style={s.projDesc}>{proj.description}</Text>
                <Text style={s.projTech}>
                  Technologies: {proj.technologies.join(", ")}
                </Text>
              </View>
            ))}
          </>
        )}

        {/* Education */}
        <Text style={s.sectionTitle}>Education</Text>
        {data.education.map((edu) => (
          <View key={edu.id} style={s.eduRow}>
            <View>
              <Text style={s.eduDegree}>{edu.degree}</Text>
              <Text style={s.eduDetail}>
                {edu.institution}
                {edu.gpa ? ` — ${edu.gpa}` : ""}
              </Text>
            </View>
            <Text style={s.eduDetail}>{edu.year}</Text>
          </View>
        ))}

        {/* Certifications */}
        {(data.certifications?.length ?? 0) > 0 && (
          <>
            <Text style={s.sectionTitle}>Certifications</Text>
            {data.certifications.map((cert) => (
              <Text key={cert.id} style={s.certText}>
                {cert.name}
              </Text>
            ))}
          </>
        )}
      </Page>
    </Document>
  );
}
