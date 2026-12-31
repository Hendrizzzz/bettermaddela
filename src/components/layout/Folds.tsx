import type { ReactNode } from "react";

/** A list of rows that open. Parts most readers skip wait here, so a page stays short and easy to scan. */
export function Folds({ children }: { children: ReactNode }) {
  return <div className="folds">{children}</div>;
}

/** One row: what is inside, in a title and one line. A link to its id opens it (see OpenTarget). */
export function Fold({ id, title, note, level = 3, children }: { id: string; title: ReactNode; note?: ReactNode; level?: 2 | 3; children: ReactNode }) {
  const Title = level === 2 ? "h2" : "h3";
  return (
    <details className="disclose fold" id={id}>
      <summary><span><Title>{title}</Title>{note && <small>{note}</small>}</span></summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}
