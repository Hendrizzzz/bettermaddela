import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import PageHeader from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "What kind of site this is, where its facts come from, and how to ask for a correction.",
};

const topics: { title: string; items: { question: string; answer: ReactNode }[] }[] = [
  {
    title: "About BetterMaddela",
    items: [
      {
        question: "Is BetterMaddela an official government website?",
        answer: <>No. The Municipal Government of Maddela does not own, run, endorse or approve it.</>,
      },
      {
        question: "Who runs this site?",
        answer: <>A volunteer, as part of the BetterLGU community. It is not a company or a government office. The volunteer’s name is not printed here. Every change to the site is public on <a href="https://github.com/Hendrizzzz/bettermaddela/commits/main" target="_blank" rel="noopener noreferrer">GitHub</a>.</>,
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
        answer: <>We need to be sure who is shown and that we may use the picture. So far only the mayor’s oath-taking photo passes both checks. Anyone shown can <a href="#wrong">ask us</a> to add or remove a photo.</>,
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
          <div className="faq" id="wrong">
            <h2>Something wrong here?</h2>
            <div className="faq-wrong">
              <p>
                We name people for the public office they hold or ran for. Town officials come from the May 2025 results
                published by Rappler and from Comelec. Barangay officials come from the DILG list of December 2026. Some
                papers on the Budget page also carry names.
              </p>
              <p>
                <strong>If you are named, you can ask us to correct or remove it.</strong> Private details come down first.
                Facts about a public office are checked against the source.
              </p>
              <p>
                Today you need a free GitHub account to reach us. We have no email address yet. Tell us the page and what is
                wrong. Everyone can read what you write, so never post a phone number, an address or anything private.
              </p>
              <a className="btn btn-primary" href="https://github.com/Hendrizzzz/bettermaddela/issues/new/choose" target="_blank" rel="noopener noreferrer">
                Tell us on GitHub <i className="bi bi-arrow-up-right" aria-hidden="true" />
              </a>
              <p>
                Is it private? Use <a href="https://github.com/Hendrizzzz/bettermaddela/security/advisories/new" target="_blank" rel="noopener noreferrer">GitHub’s private form</a>.
                It is made for security reports, and it is not shown to the public. It needs the same account.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
