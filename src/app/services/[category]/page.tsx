import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/layout/PageHeader";
import { RecordMeta } from "@/components/RecordMeta";
import { Until } from "@/components/Until";
import { WhereMap } from "@/components/maps/WhereMap";
import { getRecord } from "@/data/civic";
import { places } from "@/lib/barangays";
import { serviceCategories } from "@/lib/service-categories";

type Slug = keyof typeof serviceCategories;

const care = getRecord<{ facilities: { name: string; ownership: string; address: string; listedFor: string[]; accreditedBeds?: number; accreditedUntil: string }[] }>("maddela-philhealth-facilities-2026");
const branches = getRecord<{ offices: { agency: string; office: string; address: string }[] }>("national-branch-offices-near-quirino-2026");
const town = getRecord<{ offices: { office: string; details: string }[] }>("maddela-lgu-office-contacts-2023");
const townEmail = town.data.offices[0].details.match(/[\w.]+@[\w.]+\w/)![0];

// Pages on this site that already answer part of the question.
const MORE: Partial<Record<Slug, { href: string; title: string; note: string }[]>> = {
  agriculture: [
    { href: "/statistics#prices", title: "Rice and food prices", note: "What food costs in Quirino now and a year ago" },
    { href: "/statistics#land", title: "Rain by month", note: "When the wet months usually come" },
  ],
  infrastructure: [
    { href: "/projects", title: "Map of public works", note: "Find a road or building, its cost and who built it" },
    { href: "/government/barangay-officials", title: "Your barangay officials", note: "Who to tell about a road in your barangay" },
  ],
  "public-safety": [
    { href: "/contact", title: "Emergency numbers", note: "911 for emergencies, 143 for the Red Cross" },
    { href: "/statistics#storms", title: "Storms in Maddela", note: "Which ones drove families from home" },
  ],
  "tax-payments": [{ href: "/budget", title: "Where the money goes", note: "What the town earns and spends" }],
  environment: [{ href: "/statistics#land", title: "The land from above", note: "Trees, farms and rivers" }],
  "social-services": [{ href: "/contact", title: "DSWD regional office", note: "Phone and email" }],
  certificates: [{ href: "/government/barangay-officials", title: "Your barangay officials", note: "For papers your barangay issues" }],
};

const CARE_WORDS: Record<string, string> = {
  "Hospital, Level 1": "Hospital care", "Animal bite package": "Animal bites", "GAMOT outpatient medicines": "Medicines",
  "YAKAP clinic": "Check-ups", "Maternity care (birthing center)": "Giving birth", "Maternity care": "Giving birth",
};
const longDate = (value: string) => new Intl.DateTimeFormat("en-PH", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Manila" }).format(new Date(`${value}T00:00:00+08:00`));

// Every address in the list ends with its barangay. Count them so the map can say how many are where.
const careSpots = places
  .map((place) => ({ slug: place.slug, name: place.name, count: care.data.facilities.filter(({ address }) => address.includes(`${place.name},`)).length }))
  .filter(({ count }) => count > 0);

export function generateStaticParams() {
  return Object.keys(serviceCategories).map((category) => ({ category }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const entry = serviceCategories[category as Slug];
  return entry ? { title: entry.title, description: entry.description } : { title: "Services" };
}

export default async function ServiceCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const entry = serviceCategories[category as Slug];
  if (!entry) notFound();
  const more = MORE[category as Slug] ?? [];

  return (
    <>
      <PageHeader title={entry.title} breadcrumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: entry.label }]} />

      <section className="section section--lead">
        <div className="container split">
          <div>
            {category === "health" && (
              <div className="help">
                <h2><Until date={care.nextReviewOn} after="Places on PhilHealth’s 2026 list">Places that accept PhilHealth</Until></h2>
                <WhereMap
                  near
                  label={`Map: ${careSpots.map(({ name, count }) => `${count} in ${name}`).join(", ")}`}
                  spots={careSpots.map(({ slug, name, count }) => ({ slug, text: `${name}, ${count}` }))}
                />
                <ul className="cards">
                  {care.data.facilities.map((place) => (
                    <li key={place.name}>
                      <i className={`bi ${place.accreditedBeds ? "bi-hospital" : place.ownership === "Government" ? "bi-heart-pulse" : "bi-house-heart"}`} aria-hidden="true" />
                      <h3>{place.name}</h3>
                      <p>{place.address}</p>
                      <p><strong>{[...new Set(place.listedFor.map((item) => CARE_WORDS[item] ?? item))].join(", ")}</strong></p>
                      {place.accreditedBeds && <p>{place.accreditedBeds} beds</p>}
                      <p className="fine">{place.ownership}. <Until date={place.accreditedUntil} after={`Its PhilHealth listing ran to ${longDate(place.accreditedUntil)}. Ask if it was renewed.`}>Accredited until {longDate(place.accreditedUntil)}</Until></p>
                    </li>
                  ))}
                </ul>
                <RecordMeta record={care} />
              </div>
            )}
            {category === "social-services" && (
              <div className="help">
                <h2>PhilHealth and SSS in Santiago City</h2>
                <ul className="cards">
                  {branches.data.offices.map((place) => (
                    <li key={`${place.agency}-${place.office}`}>
                      <h3>{place.agency}</h3>
                      <p>{place.address}</p>
                    </li>
                  ))}
                </ul>
                <p className="fine">Neither agency lists a branch in Quirino. They also have offices in other nearby provinces.</p>
                <RecordMeta record={branches} />
              </div>
            )}
            <div className="ask">
              <WhereMap near label="Map with Barangay Poblacion Norte lit" spots={[{ slug: "poblacion-norte", text: "Poblacion Norte" }]} />
              <div>
                <h2>Ask at the municipal hall</h2>
                <p>Poblacion Norte, Maddela. <a href={`mailto:${townEmail}`}>{townEmail}</a></p>
                <p>Fees, requirements and waiting times are not verified here yet, so ask before you go.</p>
              </div>
            </div>
            {more.length > 0 && (
              <ul className="rows help">
                {more.map((item) => (
                  <li className="row" key={item.href + item.title}>
                    <Link className="who" href={item.href}><h3>{item.title} <i className="bi bi-arrow-right" aria-hidden="true" /></h3><p>{item.note}</p></Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <nav className="side-nav" aria-labelledby="other-services">
            <h2 id="other-services">Something else?</h2>
            {Object.entries(serviceCategories).filter(([slug]) => slug !== category).map(([slug, item]) => (
              <Link key={slug} href={`/services/${slug}`}><i className={item.icon} aria-hidden="true" /> {item.title}</Link>
            ))}
          </nav>
        </div>
      </section>
    </>
  );
}
