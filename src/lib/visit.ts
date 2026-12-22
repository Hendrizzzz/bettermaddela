import { places as barangays } from "@/lib/barangays";
import { enactedLines } from "@/lib/national-budget";
import { photo } from "@/lib/photos";

interface Spot {
  name: string;
  /** Title of its road in the national budget lines. */
  road: string;
  slug: string;
  text: string;
  /** Only photos taken on the way there. Without one, the page shows the barangay from space. */
  photoId?: string;
  caption?: string;
}

const SPOTS: Spot[] = [
  { name: "Governor\u2019s Rapids", road: "Road to Governor\u2019s Rapids", slug: "divisoria-sur", text: "A stretch of fast water on the Cagayan River. Local stories link the name to a Japanese governor general who disappeared here in the last world war.", photoId: "dpwh-photo-governors-rapids-2026-03", caption: "The road to the rapids, March 2026" },
  { name: "Maddela Eco-Tourism Park", road: "Road to the Eco-Park", slug: "dumabato-sur", text: "A nature park with a waterfall that drops in seven steps." },
  { name: "Maria Angela Falls", road: "Road to Maria Angela Falls", slug: "jose-ancheta", text: "A waterfall 15 meters high, about as tall as a five-floor building." },
  { name: "Kimmalugong Falls", road: "Road to Kimmalugong Falls", slug: "jose-ancheta", text: "Its new road passes banana plants and forest.", photoId: "dpwh-photo-kimmalugong-road-1-2026-07", caption: "The road to the falls, July 2026" },
  { name: "Pedlisan Falls", road: "Road to Pedlisan Falls", slug: "pedlisan", text: "We have not found a public description of it yet.", photoId: "subaybayan-photo-27485", caption: "A farm road in Pedlisan, not the road to the falls" },
  { name: "Bantay Aran", road: "Road to Bantay Aran", slug: "villa-agullana", text: "Its road curves past tall trees and betel palms.", photoId: "dpwh-photo-villa-agullana-bantay-aran-road-2026-06", caption: "The road to Bantay Aran, June 2026" },
  { name: "Busibos Caves", road: "Road to Busibos Caves", slug: "san-pedro", text: "We have not found a public description of them yet." },
];

export const spots = SPOTS.map(({ photoId, caption, road, ...spot }) => {
  const barangay = barangays.find(({ slug }) => slug === spot.slug)!.name;
  const lines = enactedLines.filter(({ title }) => title === road);
  if (!lines.length) throw new Error(`No budget line for ${road}`);
  return {
    ...spot,
    barangay,
    money: lines.reduce((sum, { amount }) => sum + amount, 0),
    picture: photoId
      ? { file: photo(photoId).file, alt: photo(photoId).alt, caption: caption! }
      : { file: `/assets/images/satellite/barangay-${spot.slug}.webp`, alt: `Barangay ${barangay} seen from space`, caption: `Barangay ${barangay} from space, November 2026` },
  };
});
