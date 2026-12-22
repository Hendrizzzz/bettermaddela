import type { ReactNode } from "react";

/**
 * One idea, told once: a sentence that states the answer, the picture, then
 * one line of context. The table and sources stay one tap below.
 */
export function Figure({ id, title, note, sources, children, more, moreLabel = "See the numbers", wide = false }: {
  id?: string;
  title: ReactNode;
  note?: ReactNode;
  /** Source links, always last. */
  sources?: ReactNode;
  children: ReactNode;
  more?: ReactNode;
  moreLabel?: string;
  wide?: boolean;
}) {
  return (
    <section className={wide ? "fig fig--wide" : "fig"} id={id}>
      <h2>{title}</h2>
      <div className="fig-body">{children}</div>
      {note && <p className="fig-note">{note}</p>}
      {more && (
        <details className="disclose disclose--inline fig-more">
          <summary>{moreLabel}</summary>
          <div className="disclose-body">{more}</div>
        </details>
      )}
      {sources}
    </section>
  );
}
