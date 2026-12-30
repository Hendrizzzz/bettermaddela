import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";
import { WhereMap } from "@/components/maps/WhereMap";
import { RecordMetaGroup } from "@/components/RecordMeta";
import { getRecord } from "@/data/civic";
import { enactedBudget } from "@/lib/national-budget";
import { slugify } from "@/lib/slugify";
import { spots } from "@/lib/visit";

export const metadata: Metadata = {
  title: "Places to see",
  description: "Rapids, waterfalls and caves in Maddela, Quirino: where they are on a real map, and the festival and river food.",
};

const community = getRecord("maddela-community-profile");
const satellite = getRecord("maddela-satellite-image-2026-11-17");
const photos = ["dpwh-photo-governors-rapids-2026-03", "dpwh-photo-kimmalugong-road-1-2026-07", "subaybayan-photo-27485", "dpwh-photo-villa-agullana-bantay-aran-road-2026-06"]
  .map((id) => ({ label: "photo", record: getRecord(id) }));

const FOOD = [
  ["Kanduli", "stewed in tomatoes"],
  ["Burasi", "carp in coconut milk"],
  ["Igat", "eel"],
  ["Balanban", "goby"],
  ["Ikan", "mullet"],
  ["Lasik", "freshwater shrimp"],
];

/** Short names, so all six fit on a phone. The cards below carry the full ones. */
const ON_MAP = [
  { slug: "divisoria-sur", text: "Rapids" },
  { slug: "san-pedro", text: "Caves" },
  { slug: "villa-agullana", text: "Bantay Aran", below: true },
  { slug: "dumabato-sur", text: "Eco-Park" },
  { slug: "pedlisan", text: "Pedlisan Falls" },
  { slug: "jose-ancheta", text: "Two falls", below: true },
// Each name on the map jumps to the first card for that barangay.
].map((mark) => ({ ...mark, href: `#${slugify(spots.find((spot) => spot.slug === mark.slug)!.name)}` }));

export default function VisitPage() {
  return (
    <>
      <PageHeader
        title="Places to see"
        description="Rapids, waterfalls and caves across Maddela, on a real map, with the festival and the river food."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Places to see" }]}
      />

      <section className="section" data-r="">
        <div className="container visit-lead rise">
          <WhereMap
            links
            near
            label={`Map of Maddela with ${spots.map(({ name, barangay }) => `${name} in ${barangay}`).join(", ")}`}
            spots={ON_MAP}
          />
          <div>
            <h2>Seven places, spread across six barangays</h2>
            <p>The map lights the whole barangay, not the exact spot.</p>
            <div className="pg-alert">
              <i className="bi bi-exclamation-triangle" aria-hidden="true" />
              <p><strong>Ask before you travel.</strong> Fees, opening hours and river safety are not confirmed. <Link href="/contact#provincial-government-main-line">Call the provincial government</Link></p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--wash">
        <div className="container">
          <div className="section-head"><h2>What you will find</h2></div>
          <ul className="sights">
            {spots.map((spot) => (
              <li key={spot.name} id={slugify(spot.name)}>
                <figure className="photo">
                  <img src={spot.picture.file} alt={spot.picture.alt} loading="lazy" />
                  <figcaption>{spot.picture.caption}</figcaption>
                </figure>
                <h3>{spot.name}</h3>
                <p><Link href={`/government/barangays/${spot.slug}`}>Barangay {spot.barangay}</Link></p>
                <p>{spot.text}</p>
                <p className="fine">₱{Math.round(spot.money / 1e6)} million set aside for its road since 2020</p>
              </li>
            ))}
          </ul>
          <p className="fine">We do not have photos of the places themselves that we are free to use yet. If you took one, <a href="https://github.com/Hendrizzzz/bettermaddela" target="_blank" rel="noreferrer">share it on GitHub</a>.</p>
          <RecordMetaGroup records={[{ label: "places", record: community }, { label: "road money", record: enactedBudget }, { label: "satellite image", record: satellite }, ...photos]} />
        </div>
      </section>

      <section className="section">
        <div className="container cols-two visit-more">
          <div>
            <h2>Panagsasalog, the yearly festival</h2>
            <p>It fills the streets with music and dance. The dancers play farming families who leave home at dawn and return at nightfall.</p>
            <p className="fine">The provincial tourism page says June 12 to 15. Other pages say July, so <Link href="/contact#municipal">check with the town</Link>.</p>
          </div>
          <div>
            <h2>Try the river food</h2>
            <dl className="food">
              {FOOD.map(([name, what]) => <div key={name}><dt>{name}</dt><dd>{what}</dd></div>)}
            </dl>
          </div>
          <RecordMetaGroup records={[{ label: "festival and food", record: community }]} />
        </div>
      </section>
      <NextSteps
        items={[
          { href: "/legal-history/", title: "History", text: "How Maddela came to be, on a map" },
          { href: "/barangays/", title: "Barangays", text: "Where each place is, and who leads it" },
          { href: "/contact/", title: "Before you travel", text: "Who to ask about fees, hours and the river" },
        ]}
      />
    </>
  );
}
