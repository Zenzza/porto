import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Roll } from "@/components/Roll";
import { SiteFooter } from "@/components/SiteFooter";
import { PROFILE } from "@/data/portfolio";

export const metadata: Metadata = {
  title: `Contact | ${PROFILE.name}`,
  description: `Email ${PROFILE.name} about UI/UX design or data analysis.`,
};

/** Each one opens an email with the subject and a few questions already in it. */
const STARTS = [
  {
    label: "I have a spreadsheet",
    face: "var(--sky)",
    subject: "Data analysis",
    questions: ["What is in the data?", "What would you like to learn from it?"],
  },
  {
    label: "I have screens",
    face: "var(--tomato)",
    subject: "UI/UX design",
    questions: ["What is the product?", "Where do people get stuck?"],
  },
  { label: "I have a question", face: "var(--paper)", subject: "A question", questions: [] },
];

export default function ContactPage() {
  return (
    <>
      <main id="main-content" tabIndex={-1} className="cobalt write" lang="en">
        <h1>Bring it while it’s still messy</h1>
        <p>Pick what you have. Your email app will open with a message already started.</p>
        <ul>
          {STARTS.map(({ label, face, subject, questions }) => {
            const body = questions.map((question) => `${question}\r\n\r\n\r\n`).join("");
            return (
              <li key={label}>
                <a
                  className="roll btn slab"
                  style={{ "--c": face } as CSSProperties}
                  href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}
                >
                  <Roll>{label}</Roll>
                </a>
              </li>
            );
          })}
        </ul>
        <p className="plain">
          No email app on this device? Write to{" "}
          <a className="link" href={`mailto:${PROFILE.email}`}>
            {PROFILE.email}
          </a>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
