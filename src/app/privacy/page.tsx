import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What BetterMaddela keeps on your device, who else sees your visit, and how people named here can ask for a change.",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        title="Privacy Policy"
        description="What this site keeps on your device, who else sees your visit, and how people named here can ask for a change."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
      />

      <section className="section" data-r="">
        <div className="container">
          <div className="legal-wrapper rise">
            <aside className="legal-toc">
              <h2>On this page</h2>
              <nav aria-label="Privacy sections">
                <a href="#introduction">In short</a>
                <a href="#preferences">Kept on your device</a>
                <a href="#third-parties">Who else sees your visit</a>
                <a href="#named">If you are named here</a>
                <a href="#sensitive-information">What not to send</a>
              </nav>
            </aside>

            <article className="legal-article">
              <section id="introduction" className="legal-section">
                <h2>In short</h2>
                <p className="legal-highlight">We do not ask who you are, count your visits or show ads. There is no account and no form to fill in.</p>
              </section>

              <section id="preferences" className="legal-section">
                <h2>Kept on your device</h2>
                <p>Your browser remembers these. They are not sent to us.</p>
                <ul>
                  <li>English or Filipino, once you choose one</li>
                  <li>Larger text, until you switch it off</li>
                  <li>The barangay you picked, until you press &ldquo;Forget it&rdquo; under the map</li>
                  <li>The last weather forecast, used again for up to six hours</li>
                </ul>
                <p>Clearing this site&rsquo;s data in your browser removes all of them.</p>
              </section>

              <section id="third-parties" className="legal-section">
                <h2>Who else sees your visit</h2>
                <ul>
                  <li>Vercel hosts this site. It handles the usual details of a visit, such as your IP address, under its <a href="https://vercel.com/legal/privacy-policy">privacy policy</a>.</li>
                  <li>Open-Meteo sends the forecast on the home page to your browser, so it can see your IP address. It is asked about Maddela, not about where you are.</li>
                </ul>
                <p>Fonts, icons, maps and photos come from this site. Links to GitHub, Google Maps and our sources take you to other sites, which have their own rules.</p>
              </section>

              <section id="named" className="legal-section">
                <h2>If you are named here</h2>
                <p>We name people for the public office they hold or ran for, from Comelec, Rappler and DILG lists. Some government papers we show also carry names.</p>
                <p>If you are named, you can ask us to correct or remove it. Private details come down first. Facts about a public office are checked against the source. <Link href="/faq#wrong">See how to ask</Link>.</p>
              </section>

              <section id="sensitive-information" className="legal-section">
                <h2>What not to send</h2>
                <p>Anyone can read a public issue on GitHub. Do not post IDs, health details, passwords, payments or emergency requests there. In an emergency, call 911.</p>
              </section>
            </article>
          </div>
        </div>
      </section>
      <NextSteps
        items={[
          { href: "/faq/#wrong", title: "If you are named here", text: "How to ask for a correction or removal" },
          { href: "/security/", title: "Report a security problem", text: "Privately, through GitHub" },
          { href: "/terms/", title: "Terms of use", text: "What this site is and is not" },
        ]}
      />
    </>
  );
}
