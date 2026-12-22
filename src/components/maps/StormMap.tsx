import storms from "@/data/atlas/storms.json";

const LATE = new Set(["08", "09", "10", "11"]);
const late = (date: string) => LATE.has(date.slice(5, 7));

/** The paths of every storm that passed close to town, on the map of Luzon. */
export function StormMap({ label, name, highlight }: { label: string; name: string; highlight: { date: string; text: string } }) {
  const { width, height, town } = storms;
  const at = ([x, y]: number[]) => ({ left: `${(x / width) * 100}%`, top: `${(y / height) * 100}%` });
  const special = storms.tracks.find((track) => track.date.startsWith(highlight.date));
  const tracks = [...storms.tracks].sort((a, b) => Number(late(a.date)) - Number(late(b.date)));
  return (
    <div className="storms" role="img" aria-label={label}>
      <div className="storms-map" aria-hidden="true"><div>
        <svg viewBox={`0 0 ${width} ${height}`} focusable="false">
          <path className="storms-land" d={storms.land} />
          {tracks.map((track) => <path key={track.id} className={late(track.date) ? "storm is-late" : "storm"} d={track.d} />)}
          {special && <path className="storm is-named" d={special.d} />}
          <circle cx={town[0]} cy={town[1]} r="8" />
        </svg>
        <span className="map-label" style={at([town[0], town[1] - 10])}>{name}</span>
      </div></div>
      <p className="key" aria-hidden="true">
        <span><i className="tone-coral" />August to November</span>
        <span><i className="tone-sky" />Other months</span>
        {special && <span><i className="tone-white" />{highlight.text}</span>}
      </p>
    </div>
  );
}
