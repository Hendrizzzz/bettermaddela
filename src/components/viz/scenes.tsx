import type { Tone } from "@/components/viz/charts";
import { Mark } from "@/components/viz/Crowd";
import { outOf } from "@/lib/share";

/** Ten neighbors, with children, grown-ups and elders each in their own shape. */
export function TenPeople({ groups, label }: { groups: { shape: "child" | "person" | "elder"; label: string; value: number; tone: Tone }[]; label: string }) {
  const counts = outOf(groups.map((group) => group.value), 10);
  const people = groups.flatMap((group, index) => Array.from({ length: counts[index] }, () => group));
  return (
    <div className="ten" role="img" aria-label={label}>
      <div aria-hidden="true">{people.map((person, index) => <Mark key={index} index={index} shape={person.shape} tone={person.tone} />)}</div>
      <p className="key" aria-hidden="true">{groups.map((group, index) => <span key={group.label}><i className={`tone-${group.tone}`} />{counts[index] || "Under 1"} {group.label}</span>)}</p>
    </div>
  );
}
