import { buildTaxDatesIcs, CALENDAR_FILES } from "@/lib/calendar-ics";

export const dynamic = "force-static";

export function GET(): Response {
  return new Response(buildTaxDatesIcs(), {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="${CALENDAR_FILES.taxDates2027.filename}"`,
    },
  });
}
