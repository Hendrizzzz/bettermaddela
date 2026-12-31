"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps, type NextStep } from "@/components/layout/NextSteps";
import { useLanguage } from "@/contexts/LanguageContext";
import { serviceCopy } from "@/lib/service-copy";

const ISSUES = "https://github.com/Hendrizzzz/bettermaddela/issues/new/choose";
const PRIVATE = "https://github.com/Hendrizzzz/bettermaddela/security/advisories/new";

const Out = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
const Call = () => <a href="tel:911">911</a>;

interface Copy {
  title: string;
  lead: string;
  next: { title: string; items: NextStep[] };
  topics: { title: string; items: { question: string; answer: ReactNode }[] }[];
  wrong: { title: string; names: string; yours: ReactNode; account: string; button: string; private: ReactNode };
}

const faqCopy: { en: Copy; fil: Copy } = {
  en: {
    title: "Questions and answers",
    lead: "What kind of site this is, where its facts come from, and how to ask for a correction.",
    next: {
      title: "Where to next",
      items: [
        { href: "/sources/", title: "Check our sources", text: "Every record, its source and when we checked it" },
        { href: "/contact/", title: "Who to call", text: "911, the Red Cross and offices" },
        { href: "/services/", title: "All services", text: "Certificates, permits, health and more" },
      ],
    },
    topics: [
      {
        title: "About BetterMaddela",
        items: [
          { question: "Is BetterMaddela an official government website?", answer: <>No. The Municipal Government of Maddela does not own, run, endorse or approve it.</> },
          { question: "Who runs this site?", answer: <>A volunteer, as part of the BetterLGU community. It is not a company or a government office. The volunteer’s name is not printed here. Every change to the site is public on <Out href="https://github.com/Hendrizzzz/bettermaddela/commits/main">GitHub</Out>.</> },
          { question: "Why are some sections unavailable?", answer: <>We publish a fact only after we find its source and check that it is recent. If sources are missing or disagree, we leave it out.</> },
          { question: "Where can I check the evidence?", answer: <>Every chart and list links to its source. All of them are on the <Link href="/sources">Check our sources page</Link>.</> },
          { question: "Why do most officials have no photo?", answer: <>We need to be sure who is shown and that we may use the picture. So far only the mayor’s oath-taking photo passes both checks. Anyone shown can <a href="#wrong">ask us</a> to add or remove a photo.</> },
        ],
      },
      {
        title: "Using the site",
        items: [
          { question: "Can I apply for a permit or make a payment here?", answer: <>No. This site only gives information. It cannot take applications, payments, appointments or complaints. See <Link href="/services/business">how to open or renew a business</Link> and <Link href="/services/tax-payments">how to pay taxes</Link>.</> },
          { question: "What should I do with time-sensitive information?", answer: <>Look at the date beside its source, then confirm with the government office before you rely on it.</> },
          { question: "Why are local emergency numbers missing?", answer: <>The national lines, 911 and the Red Cross on 143, are on the <Link href="/contact">Contact page</Link>. Numbers for Maddela’s own police, fire and disaster offices need direct, recent confirmation first, so they are left out until then. In an emergency, call <Call />.</> },
        ],
      },
    ],
    wrong: {
      title: "Something wrong here?",
      names: "We name people for the public office they hold or ran for. Town officials come from the May 2025 results published by Rappler and from Comelec. Barangay officials come from the DILG list of December 2026. Some papers on the Budget page also carry names.",
      yours: <><strong>If you are named, you can ask us to correct or remove it.</strong> Private details come down first. Facts about a public office are checked against the source.</>,
      account: "To reach us you need a free GitHub account. We have no email address yet. Tell us the page and what is wrong. Everyone can read what you write, so never post a phone number, an address or anything private.",
      button: "Tell us on GitHub",
      private: <>Is it private? With the same GitHub account, use <Out href={PRIVATE}>GitHub’s private form</Out>. It is made for security reports, and it is not shown to the public.</>,
    },
  },
  fil: {
    title: "Mga tanong at sagot",
    lead: "Kung anong uri ng site ito, saan galing ang mga detalye, at paano humiling ng pagtatama.",
    next: {
      title: "Saan susunod",
      items: [
        { href: "/sources/", title: "Suriin ang mga sanggunian", text: "Bawat record, ang pinagmulan nito at kailan namin sinuri" },
        { href: "/contact/", title: "Sino ang tatawagan", text: "911, Red Cross at mga opisina" },
        { href: "/services/", title: "Lahat ng serbisyo", text: "Sertipiko, permit, kalusugan at iba pa" },
      ],
    },
    topics: [
      {
        title: "Tungkol sa BetterMaddela",
        items: [
          { question: "Opisyal na website ba ito ng pamahalaan?", answer: <>Hindi. Hindi ito pag-aari, pinatatakbo, ineendorso o inaprubahan ng Pamahalaang Bayan ng Maddela.</> },
          { question: "Sino ang gumagawa ng site na ito?", answer: <>Isang volunteer, bilang bahagi ng komunidad ng BetterLGU. Hindi ito kompanya o opisina ng gobyerno. Hindi nakasulat dito ang pangalan ng volunteer. Makikita ng lahat ang bawat pagbabago sa site sa <Out href="https://github.com/Hendrizzzz/bettermaddela/commits/main">GitHub</Out>.</> },
          { question: "Bakit may mga bahaging wala pa?", answer: <>Inilalagay lang namin ang isang detalye kapag nakita na namin ang pinagmulan nito at natiyak na bago pa ito. Kung walang sanggunian o magkaiba ang sinasabi, hindi namin inilalagay.</> },
          { question: "Saan ko masusuri ang ebidensya?", answer: <>May link sa sanggunian ang bawat tsart at listahan. Nasa <Link href="/sources">pahina ng mga sanggunian</Link> ang lahat.</> },
          { question: "Bakit walang larawan ang karamihan ng opisyal?", answer: <>Kailangan naming matiyak kung sino ang nasa larawan at kung puwede namin itong gamitin. Sa ngayon, ang larawan lang ng panunumpa ng mayor ang pumasa sa dalawa. Puwedeng <a href="#wrong">hilingin sa amin</a> ng sinumang nasa larawan na idagdag o alisin ito.</> },
        ],
      },
      {
        title: "Paggamit ng site",
        items: [
          { question: "Puwede ba akong mag-apply ng permit o magbayad dito?", answer: <>Hindi. Impormasyon lang ang ibinibigay ng site na ito. Hindi ito tumatanggap ng application, bayad, appointment o reklamo. Tingnan kung <Link href="/services/business">paano magbukas o mag-renew ng negosyo</Link> at <Link href="/services/tax-payments">paano magbayad ng buwis</Link>.</> },
          { question: "Paano kung may petsa o nagbabago ang impormasyon?", answer: <>Tingnan ang petsa sa tabi ng sanggunian, saka magtanong muna sa opisina ng gobyerno bago umasa rito.</> },
          { question: "Bakit wala ang mga lokal na numero sa emergency?", answer: <>Nasa <Link href="/contact">pahina ng Contact</Link> ang mga pambansang numero, ang 911 at ang Red Cross sa 143. Kailangan munang tuwirang makumpirma ang mga numero ng pulis, bumbero at disaster office ng Maddela, kaya wala pa rito ang mga ito. Kung emergency, tumawag sa <Call />.</> },
        ],
      },
    ],
    wrong: {
      title: "May mali ba rito?",
      names: "Pinapangalanan namin ang mga tao dahil sa posisyong hawak o tinakbuhan nila. Galing ang mga opisyal ng bayan sa resulta ng Mayo 2025 na inilabas ng Rappler at sa Comelec. Galing ang mga opisyal ng barangay sa listahan ng DILG noong Disyembre 2026. May mga pangalan din sa ilang dokumento sa pahina ng Badyet.",
      yours: <><strong>Kung nakapangalan ka, puwede mong ipatama o ipaalis ito.</strong> Inuuna naming alisin ang mga pribadong detalye. Sinusuri sa sanggunian ang mga detalye tungkol sa pampublikong posisyon.</>,
      account: "Kailangan mo ng libreng GitHub account para maabot kami. Wala pa kaming email address. Sabihin kung aling pahina at ano ang mali. Mababasa ng lahat ang isusulat mo, kaya huwag maglagay ng numero ng telepono, tirahan o anumang pribado.",
      button: "Sabihin sa amin sa GitHub",
      private: <>Pribado ba ito? Gamit ang parehong GitHub account, buksan ang <Out href={PRIVATE}>pribadong form ng GitHub</Out>. Para ito sa mga ulat tungkol sa seguridad, at hindi ito nakikita ng publiko.</>,
    },
  },
};

export function FaqView() {
  const { language } = useLanguage();
  const t = faqCopy[language], wrong = t.wrong;
  return (
    <div lang={language}>
      <PageHeader title={t.title} description={t.lead} breadcrumbs={[{ label: serviceCopy[language].home, href: "/" }, { label: "FAQ" }]} />
      <section className="section" data-r="">
        <div className="container">
          {t.topics.map((topic, at) => (
            <div className="faq rise" style={{ "--i": at } as CSSProperties} key={at}>
              <h2>{topic.title}</h2>
              <div className="faq-list">
                {topic.items.map((item, index) => (
                  <details className="faq-accordion disclose" key={index}>
                    <summary>{item.question}</summary>
                    <p className="faq-answer">{item.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}
          <div className="faq faq--wrong" id="wrong">
            <h2>{wrong.title}</h2>
            <div className="faq-wrong">
              <p>{wrong.names}</p>
              <p>{wrong.yours}</p>
              <p>{wrong.account}</p>
              <a className="btn btn-primary" href={ISSUES} target="_blank" rel="noopener noreferrer">{wrong.button} <i className="bi bi-arrow-up-right" aria-hidden="true" /></a>
              <p>{wrong.private}</p>
            </div>
          </div>
        </div>
      </section>
      <NextSteps title={t.next.title} items={t.next.items} />
    </div>
  );
}
