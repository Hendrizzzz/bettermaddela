import Link from "next/link";
import type { ReactNode } from "react";
import { EnglishOnly } from "@/components/layout/EnglishOnly";

export interface Kpi {
  value: ReactNode;
  label: ReactNode;
}

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  breadcrumbs: Array<{ label: string; href?: string }>;
  /** Up to four key figures under the title. Each carries what it counts and when. */
  kpis?: Kpi[];
}

export default function PageHeader({ title, description, breadcrumbs, kpis }: PageHeaderProps) {
  return (
    <section className="page-header" data-r="">
      <div className="container">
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
        {kpis && kpis.length > 0 && (
          <div className="kpis">
            {kpis.map((kpi, index) => (
              <div key={index} className="rise" style={{ "--i": index + 2 } as React.CSSProperties}>
                <b>{kpi.value}</b>
                <span>{kpi.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
