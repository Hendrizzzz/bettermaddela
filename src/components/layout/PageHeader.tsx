import Link from "next/link";
import type { ReactNode } from "react";
import { EnglishOnly } from "@/components/layout/EnglishOnly";

export interface HeaderPhoto { file: string; alt: string; width: number; height: number; caption: string; by: string }

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  breadcrumbs: Array<{ label: string; href?: string }>;
  /** A real photo of the place the page is about. Never shown larger than its own pixels. */
  photo?: HeaderPhoto;
}

/** Credited on the picture, and held to its own width so it stays sharp. */
export function PhotoFigure({ photo }: { photo: HeaderPhoto }) {
  return (
    <figure className="page-photo" style={{ maxWidth: photo.width }}>
      <img src={photo.file} alt={photo.alt} width={photo.width} height={photo.height} />
      <figcaption>{photo.caption}<span>Photo: {photo.by}</span></figcaption>
    </figure>
  );
}

export default function PageHeader({ title, description, breadcrumbs, photo }: PageHeaderProps) {
  return (
    <section className="page-header" data-r="">
      <div className={photo ? "container page-header-grid" : "container"}>
       <div>
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;
            return (
              <span key={`${crumb.label}-${index}`}>
                {crumb.href && !isLast ? (
                  <Link href={crumb.href}>{crumb.label}</Link>
                ) : (
                  <span aria-current={isLast ? "page" : undefined}>{crumb.label}</span>
                )}
                {!isLast && <span aria-hidden="true">/</span>}
              </span>
            );
          })}
        </nav>
        <h1 className="rise">{title}</h1>
        <EnglishOnly />
        {description && <p className="page-header-desc rise" style={{ "--i": 1 } as React.CSSProperties}>{description}</p>}
       </div>
       {photo && <PhotoFigure photo={photo} />}
      </div>
    </section>
  );
}
