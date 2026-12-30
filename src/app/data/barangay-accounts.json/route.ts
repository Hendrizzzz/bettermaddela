import { createDatasetResponse } from "@/lib/data-exports";

export const dynamic = "force-static";

export function GET(): Response {
  return createDatasetResponse("barangay-accounts", "json");
}
