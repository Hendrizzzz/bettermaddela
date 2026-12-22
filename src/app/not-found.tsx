import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The requested page is not available in BetterMaddela.",
};

export default function NotFound() {
  return (
    <section className="section">
      <div className="container stack">
        <h1>We could not find that page</h1>
        <p>It may have moved, or it is not part of the published BetterMaddela information.</p>
        <p><Link className="btn btn-primary" href="/">Go to the home page</Link></p>
      </div>
    </section>
  );
}
