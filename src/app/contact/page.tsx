import type { Metadata } from "next";
import { ContactView, type Entry, type Group } from "@/components/services/ContactView";
import { TownHall } from "@/components/services/Parts";
import { getRecord, getSource } from "@/data/civic";
import { provinceMap, row, townHall } from "@/lib/service-data";

export const metadata: Metadata = {
  title: "Contact",
  description: "Emergency numbers and the published contacts of town, power, provincial and national offices for Maddela.",
};

// 911 and 143 are written on the page, so stop the build if the reviewed record ever drops one.
const hotlines = getRecord<{ entries: { details: string }[] }>("national-emergency-hotlines-2026").data.entries.map(({ details }) => details);
if (!["911", "143"].every((number) => hotlines.includes(number))) throw new Error("The emergency record no longer lists 911 and 143");

const group = (id: string, entries: Entry[], retrievedOn = ""): Group => ({ entries, retrievedOn, sources: [row(id, "contacts", "mga contact")] });

export default function ContactPage() {
  const municipal = getRecord<{ offices: Entry[] }>("maddela-lgu-office-contacts-2023").data;
  const town = group("maddela-lgu-office-contacts-2023", municipal.offices);
  const power = getRecord<{ office: string; phone: string; email: string; headOffice: string; headOfficePhone: string }>("quirelco-maddela-branch-contact-2026").data;
  const provincial = getRecord<{ entries: Entry[]; retrievedOn: string }>("quirino-provincial-contacts-2026").data;
  const national = getRecord<{ entries: Entry[]; retrievedOn: string }>("national-agency-contacts-2026").data;
  const dswd = national.entries.find(({ office }) => office.startsWith("DSWD office in Quirino"))!.office;
  return (
    <ContactView
      dswd={dswd}
      emergency={[row("national-emergency-hotlines-2026", "hotlines", "mga hotline")]}
      municipal={{ ...town, sources: [...town.sources, townHall.source] }}
      power={group("quirelco-maddela-branch-contact-2026", [
        { office: power.office, details: `${power.phone}; ${power.email}` },
        { office: "QUIRELCO head office", details: power.headOfficePhone, address: power.headOffice },
      ])}
      provincial={group("quirino-provincial-contacts-2026", provincial.entries, provincial.retrievedOn)}
      national={group("national-agency-contacts-2026", national.entries, national.retrievedOn)}
      map={<TownHall spot={townHall.spot} />}
      mapLinks={{ "Provincial address": provinceMap }}
      links={{ psa: getSource("psa-psgc-maddela").url!, zip: getSource("phlpost-zip-code-locator").url! }}
    />
  );
}
