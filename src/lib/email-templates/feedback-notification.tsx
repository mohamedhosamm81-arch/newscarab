import React from "react";
import { Body, Container, Head, Heading, Hr, Html, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";

interface Props {
  name?: string;
  rating?: number;
  category?: string;
  message?: string;
  contact?: string;
  branch?: string;
  staff?: string;
}

const FeedbackNotification = ({
  name,
  rating,
  category,
  message,
  contact,
  branch,
  staff,
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`New ${category ?? "feedback"} from ${name ?? "a visitor"}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>NEW SCARAB — New feedback</Heading>
        <Hr style={hr} />
        <Text style={row}>
          <b>From:</b> {name || "—"}
        </Text>
        <Text style={row}>
          <b>Rating:</b> {rating ? `${rating}/5 ${"★".repeat(rating)}` : "—"}
        </Text>
        <Text style={row}>
          <b>Type:</b> {category || "—"}
        </Text>
        {branch ? (
          <Text style={row}>
            <b>Branch:</b> {branch}
          </Text>
        ) : null}
        {staff ? (
          <Text style={row}>
            <b>{staff.includes(",") ? "Rated team members" : "Rated team member"}:</b> {staff}
          </Text>
        ) : null}
        {contact ? (
          <Text style={row}>
            <b>Contact:</b> {contact}
          </Text>
        ) : null}
        <Text style={row}>
          <b>Message:</b>
        </Text>
        <Text style={msg}>{message || "—"}</Text>
      </Container>
    </Body>
  </Html>
);

export const template = {
  component: FeedbackNotification,
  subject: (d: Record<string, any>) =>
    `New Scarab — New ${d["category"] ?? "feedback"} (${d["rating"] ?? "?"}/5)`,
  displayName: "Feedback notification",
  to: "mhosamm89@gmail.com",
  previewData: {
    name: "Ahmed Hassan",
    rating: 5,
    category: "compliment",
    message: "Thank you for the excellent service.",
    branch: "luxor",
    staff: "Azhar Reda, Hesham Sharara",
  },
} satisfies TemplateEntry;

const main = { backgroundColor: "#ffffff", fontFamily: "Montserrat, Arial, sans-serif" };
const container = { padding: "24px 28px", borderTop: "4px solid #D4AF37" };
const h1 = {
  fontFamily: "Cinzel, Georgia, serif",
  color: "#030303",
  fontSize: "20px",
  letterSpacing: "1px",
};
const hr = { borderColor: "#D4AF37" };
const row = { fontSize: "14px", color: "#222", margin: "6px 0" };
const msg = {
  fontSize: "14px",
  color: "#222",
  whiteSpace: "pre-wrap" as const,
  background: "#faf6e8",
  padding: "12px",
  borderRadius: "6px",
};
