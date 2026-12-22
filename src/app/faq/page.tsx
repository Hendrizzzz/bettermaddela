import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import PageHeader from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Who runs BetterMaddela, where its facts come from, and what this site can and cannot do.",
};

const topics: { title: string; items: { question: string; answer: ReactNode }[] }[] = [
  {
    title: "About BetterMaddela",
    items: [
      {
        question: "Is BetterMaddela an official government website?",
        answer: <>No. It is an independent, volunteer-maintained civic-information project and is not owned, operated, endorsed, or approved by the Municipal Government of Maddela.</>,
      },
      {
        question: "Why are some sections unavailable?",
        answer: <>We publish a fact only after we find its source and check that it is recent. If sources are missing or disagree, we leave it out.</>,
      },
      {
        question: "Where can I check the evidence?",
        answer: <>Every chart and list links to its source. All of them are on the <Link href="/sources">Sources page</Link>.</>,
      },
      {
        question: "Why do most officials have no photo?",
        answer: <>We need to be sure who is shown and that we may use the picture. So far only the mayor’s oath-taking photo passes both checks. Anyone shown can ask us to add or remove a photo on the <Link href="/contact#corrections">Contact page</Link>.</>,
      },
    ],
  },
  {
    title: "Using the site",
    items: [
      {
        question: "Can I apply for a permit or make a payment here?",
        answer: <>No. This site only gives information. It cannot take applications, payments, appointments or complaints.</>,
      },
      {
        question: "What should I do with time-sensitive information?",
        answer: <>Look at the date beside its source, then confirm with the government office before you rely on it.</>,
      },
      {
        question: "Why are local emergency numbers missing?",
        answer: <>The national lines, 911 and the Red Cross on 143, are on the <Link href="/contact">Contact page</Link>. Numbers for Maddela&apos;s own police, fire and disaster offices need direct, recent confirmation first, so they are left out until then. In an emergency, call 911.</>,
      },
      {
        question: "How do I report an error?",
        answer: <>Open a public issue through the <Link href="/contact#corrections">Contact page</Link>. Do not include private records, credentials, health information, or emergency requests.</>,
      },
    ],
  },
];

export default function FAQPage() {
  return (
    <>
      <PageHeader title="Questions and answers" breadcrumbs={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />
      <section className="section section--lead">
        <div className="container">
          {topics.map((topic) => (
            <div className="faq" key={topic.title}>
              <h2>{topic.title}</h2>
              <div className="faq-list">
                {topic.items.map((item) => (
                  <details className="faq-accordion disclose" key={item.question}>
                    <summary>{item.question}</summary>
                    <p className="faq-answer">{item.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
