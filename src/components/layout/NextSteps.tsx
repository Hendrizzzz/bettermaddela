import Link from "next/link";

export interface NextStep {
  href: string;
  title: string;
  text: string;
}

/** Every page ends with where to go next, so no reader is left at a dead end. */
export function NextSteps({ items, title = "Where to next" }: { items: NextStep[]; title?: string }) {
  return (
    <nav className="next-steps" aria-label={title}>
      <div className="container">
        <h2>{title}</h2>
        <ul>
          {items.map((item) => {
            const away = /^https?:/.test(item.href);
            const body = (
              <>
                <strong>{item.title}</strong>
                <span>{item.text}</span>
                <i className={`bi ${away ? "bi-arrow-up-right" : "bi-arrow-right"}`} aria-hidden="true" />
              </>
            );
            return (
              <li key={item.href}>
                {away ? <a href={item.href} target="_blank" rel="noopener noreferrer">{body}<span className="sr-only"> (opens in a new tab)</span></a> : <Link href={item.href}>{body}</Link>}
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
