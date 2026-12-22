import type { ReactNode } from "react";
import Link from "next/link";
import { RecordMeta } from "@/components/RecordMeta";
import { getRecord } from "@/data/civic";

interface Task { task: string; office?: string; href?: string }
const duties = getRecord<{ barangay: Task[]; municipal: Task[] }>("local-office-duties-ra-7160");

function Hall({ icon, name, where, tasks }: { icon: string; name: string; where: ReactNode; tasks: Task[] }) {
  return (
    <li>
      <i className={`bi ${icon}`} aria-hidden="true" />
      <h3>{name}</h3>
      <p>{where}</p>
      <ul>
        {tasks.map(({ task, office, href }) => (
          <li key={task}>
            {href ? <Link href={href}>{task}</Link> : task}
            {office && <span>{office}</span>}
          </li>
        ))}
      </ul>
    </li>
  );
}

/** Which door to knock on. The first two lists follow the Local Government Code; the third points to other reviewed records. */
export function WhichHall() {
  return (
    <>
      <ul className="halls">
        <Hall icon="bi-house-door" name="Your barangay hall" where={<Link href="/government/barangay-officials">Find your barangay officials</Link>} tasks={duties.data.barangay} />
        <Hall icon="bi-building" name="The municipal hall" where="In Poblacion Norte" tasks={duties.data.municipal} />
        <Hall
          icon="bi-signpost-split"
          name="Somewhere else"
          where="National offices and clinics"
          tasks={[
            { task: "Register to vote", office: "Comelec office in Maddela", href: "#vote" },
            { task: "PhilHealth or SSS", office: "Santiago City", href: "/services/social-services" },
            { task: "See a doctor", office: "Hospital or clinic", href: "/services/health" },
          ]}
        />
      </ul>
      <p className="fine">The law gives these jobs to these offices. Ask first about fees, papers to bring and office hours.</p>
      <RecordMeta record={duties} />
    </>
  );
}
