import React from "react";
import { Body, Container, Head, Heading, Hr, Html, Preview, Text } from "@react-email/components";
import type { TemplateData, TemplateEntry } from "./registry";

/**
 * Template data arrives as untyped values from the sender, so every field is read
 * through a helper that ignores anything of the wrong shape.
 */
const textOf = (data: TemplateData, key: string): string | undefined => {
  const value = data[key];
  return typeof value === "string" && value.length > 0 ? value : undefined;
};

const ratingOf = (data: TemplateData): number | undefined => {
  const value = data["rating"];
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
};

const FeedbackNotification = (data: TemplateData) => {
  const name = textOf(data, "name");
  const rating = ratingOf(data);
  const category = textOf(data, "category");
  const message = textOf(data, "message");
  const contact = textOf(data, "contact");
  const branch = textOf(data, "branch");
  const staff = textOf(data, "staff");

  return (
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
};

export const template = {
  component: FeedbackNotification,
  subject: (data: TemplateData) =>
    `New Scarab — New ${textOf(data, "category") ?? "feedback"} (${ratingOf(data) ?? "?"}/5)`,
  displayName: "Feedback notification",
  to: "malek.accountant@newscarab-luxor.com",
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
