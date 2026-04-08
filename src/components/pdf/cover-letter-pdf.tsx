import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { CoverLetterData } from "@/lib/types";

const s = StyleSheet.create({
  page: {
    padding: "25mm 25mm",
    fontFamily: "Helvetica",
    fontSize: 11,
    lineHeight: 1.5,
    color: "#1a1a1a",
  },
  date: {
    marginBottom: 16,
    color: "#444",
  },
  recipient: {
    marginBottom: 16,
  },
  paragraph: {
    marginBottom: 12,
    textAlign: "justify",
  },
  signOff: {
    marginTop: 8,
    marginBottom: 4,
  },
  senderName: {
    fontFamily: "Helvetica-Bold",
    marginBottom: 2,
  },
  senderContact: {
    fontSize: 10,
    color: "#444",
  },
});

export function CoverLetterPDF({ data }: { data: CoverLetterData }) {
  return (
    <Document>
      <Page size="A4" style={s.page}>
        <Text style={s.date}>{data.date}</Text>
        <Text style={s.recipient}>{data.recipientLine}</Text>
        <Text style={s.paragraph}>{data.openingParagraph}</Text>
        <Text style={s.paragraph}>{data.experienceParagraph}</Text>
        <Text style={s.paragraph}>{data.skillsParagraph}</Text>
        <Text style={s.paragraph}>{data.closingParagraph}</Text>
        <View style={s.signOff}>
          <Text>{data.signOff}</Text>
        </View>
        <Text style={s.senderName}>{data.senderName}</Text>
        <Text style={s.senderContact}>{data.senderContact}</Text>
      </Page>
    </Document>
  );
}
