import Link from "next/link";
import { getDatasetSummary, type DataExportId } from "@/lib/data-exports";

/** Server only: quiet download lines beside the pictures the files hold. */
export function DataLinks({ files }: { files: { id: DataExportId; label: string }[] }) {
  return (
    <div className="data-links">
      {files.map(({ id, label }) => {
        const { csvUrl, jsonUrl } = getDatasetSummary(id);
        return (
          <p key={id}>
            <span>Download {label}:</span>
            {/* Plain links, so no slash is added after the file name. */}
            <a href={csvUrl} download>CSV<span className="sr-only">, {label}</span></a>
            <a href={jsonUrl} download>JSON<span className="sr-only">, {label}</span></a>
          </p>
        );
      })}
      <p><Link href="/sources#download">All data downloads</Link></p>
    </div>
  );
}
