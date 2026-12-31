"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { MAP_LAYERS } from "@/components/home/map-layers";

type Box = [number, number, number, number];
interface View { x: number; y: number; w: number; h: number; anchor?: [number, number] }

export interface HomeMapCore {
  lon0: number;
  lat0: number;
  kx: number;
  k: number;
  maddela: string;
  maddelaBox: Box;
  quirinoBox: Box;
  land: string;
}
/** One per barangay outline, in the order of home-map-outlines.json. */
export interface HomeMapBarangay { name: string; slug: string; population: number }
export interface HomeMapCopy {
  label: string;
  views: { philippines: string; quirino: string; maddela: string; town: string };
  goTo: string;
  hint: ReactNode;
  hintTouch: string;
  toast: string;
  people: (count: string) => string;
  open: string;
  /** On a touch screen the first tap names a barangay. */
  tapAgain: string;
  credit: string;
  creditTitle: string;
  hall: string;
  zoomIn: string;
  zoomOut: string;
}
interface Outlines { provinces: [string, string][]; munis: [string, string, string][]; barangays: [string, string][] }

const VIEW_KEYS = ["philippines", "quirino", "maddela", "town"] as const;
type ViewKey = (typeof VIEW_KEYS)[number];
const CREDITS = "https://github.com/Hendrizzzz/bettermaddela/blob/main/ATTRIBUTION.md#code-content-and-assets";
const smooth = (a: number, b: number, t: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * One satellite view from the whole Philippines down to the town centre. The map moves by
 * changing the SVG viewBox, so every picture and outline shares one frame and never jumps.
 */
/** `hall`: the municipal hall in degrees [lat, lng], from the reviewed map points. */
export function HomeMap({ core, barangays, hall, copy }: { core: HomeMapCore; barangays: HomeMapBarangay[]; hall: [number, number]; copy: HomeMapCopy }) {
  const router = useRouter();
  const card = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null);
  const [outlines, setOutlines] = useState<Outlines | null>(null);
  const [ready, setReady] = useState<Set<string>>(() => new Set(MAP_LAYERS.filter((layer) => layer.eager).flatMap((layer) => layer.tiles.map((tile) => tile.file))));
  const [active, setActive] = useState<ViewKey>("philippines");
  const fly = useRef<(key: ViewKey) => void>(() => {});
  const zoom = useRef<(factor: number) => void>(() => {});
  // The map is set up once; hover words follow the language through this.
  const words = useRef(copy);
  words.current = copy;

  const X = (lon: number) => (lon - core.lon0) * core.kx, Y = (lat: number) => (core.lat0 - lat) * core.k;
  const boxOf = ([w, s, e, n]: Box): Box => [X(w), Y(n), X(e), Y(s)];
  const [mx0, my0, mx1, my1] = core.maddelaBox, Mc: [number, number] = [(mx0 + mx1) / 2, (my0 + my1) / 2];
  const q = core.quirinoBox;
  const H: [number, number] = [X(hall[1]), Y(hall[0])];
  const view = (cx: number, cy: number, w: number, anchor: [number, number]): View => ({ x: cx - w / 2, y: cy - w / 2, w, h: w, anchor });
  const VIEWS: Record<ViewKey, View> = {
    // The whole country, Batanes to Tawi-Tawi. The sea beyond the picture is painted the same colour.
    philippines: view(X(121.6), Y(12.9), Y(4.4) - Y(21.2), Mc),
    quirino: view((q[0] + q[2]) / 2 + 4, (q[1] + q[3]) / 2, (q[2] - q[0]) * 1.45, Mc),
    maddela: view(Mc[0], Mc[1] + 2, (mx1 - mx0) * 1.12, Mc),
    town: view(H[0], H[1], 7, H),
  };
  const v0 = VIEWS.philippines;

  // The outlines are large, so they load after the page, in their own file.
  useEffect(() => {
    let live = true;
    import("@/data/atlas/home-map-outlines.json").then((module) => { if (live) setOutlines(module.default as unknown as Outlines); });
    return () => { live = false; };
  }, []);

  useEffect(() => {
    const map = svg.current!, box = card.current!;
    const veil = map.querySelector<SVGPathElement>(".veil")!;
    const tip = box.querySelector<HTMLElement>(".hm-tip")!, toast = box.querySelector<HTMLElement>(".hm-toast")!, hint = box.querySelector<HTMLElement>(".hm-hint")!;
    const labels = [
      { el: box.querySelector<HTMLElement>(".is-plain")!, x: (q[0] + q[2]) / 2 - 10, y: (q[1] + q[3]) / 2 + 12, show: (w: number) => w > 80 && w < 520 },
      { el: box.querySelector<HTMLElement>(".is-town")!, x: Mc[0] - 4, y: my0 - 1.5, show: (w: number) => w > 28 },
      { el: box.querySelector<HTMLElement>(".hm-pin")!, x: H[0], y: H[1], show: (w: number) => w < 26 },
    ];
    const bounds: Box = [X(116.6), Y(21), X(126.8), Y(4.8)];
    const layers = [...MAP_LAYERS].reverse().map((layer) => { const b = boxOf(layer.b); return { box: b, res: (b[2] - b[0]) / layer.px }; });
    const lazy = MAP_LAYERS.flatMap((layer, index) => {
      // A picture is wanted once the one below it would be stretched past 1.2 times its pixels.
      const below = index > 0 ? (boxOf(MAP_LAYERS[index - 1].b)[2] - boxOf(MAP_LAYERS[index - 1].b)[0]) / MAP_LAYERS[index - 1].px : Infinity;
      return layer.eager ? [] : layer.tiles.map((tile) => ({ file: tile.file, box: boxOf(tile.b), below, layer: index, whole: boxOf(layer.b) }));
    });
    const asked = new Set<string>();
    const dpr = () => Math.max(1, window.devicePixelRatio || 1);
    const size = () => map.getBoundingClientRect();
    // Crisp rule: the sharpest picture under the centre of the view sets how far you can zoom.
    // One screen pixel may stretch a picture pixel by at most 1.5 times.
    const resAt = (x: number, y: number) => { for (const l of layers) if (x > l.box[0] && x < l.box[2] && y > l.box[1] && y < l.box[3]) return l.res; return layers[layers.length - 1].res; };
    const minW = (cx: number, cy: number) => size().width * dpr() * resAt(cx, cy) / 1.5;
    // Zooming out stops where the whole country fits, top to bottom.
    const maxW = () => { const r = size(); return VIEWS.philippines.w * Math.max(0.75, r.width / r.height || 1); };
    let vb: View = { ...(reduced() ? VIEWS.maddela : v0) };
    const fit = (v: View): View => {
      const r = size(), aspect = r.height / r.width || 1;
      const cx = Math.min(Math.max(v.x + v.w / 2, bounds[0]), bounds[2]);
      const cy = Math.min(Math.max(v.y + v.h / 2, bounds[1]), bounds[3]);
      const w = Math.min(Math.max(v.w, minW(cx, cy)), maxW()), h = w * aspect;
      return { x: cx - w / 2, y: cy - h / 2, w, h };
    };
    // Fetch the finer pictures only when this view (or the one a flight is heading to) needs them.
    // Phones count at most two device pixels per screen pixel, so a first visit stays light.
    const want = (v: View) => {
      const perPixel = v.w / (size().width * Math.min(dpr(), 2));
      const wanted = lazy.filter((tile) => perPixel <= tile.below / 1.2);
      // A picture hidden under a finer one that fills the whole view is skipped.
      const inside = (b: Box) => b[0] <= v.x && b[1] <= v.y && b[2] >= v.x + v.w && b[3] >= v.y + v.h;
      const cover = Math.max(0, ...wanted.filter((tile) => inside(tile.whole)).map((tile) => tile.layer));
      for (const tile of wanted) {
        if (asked.has(tile.file) || tile.layer < cover) continue;
        if (tile.box[2] < v.x || tile.box[0] > v.x + v.w || tile.box[3] < v.y || tile.box[1] > v.y + v.h) continue;
        asked.add(tile.file);
        const picture = new Image();
        picture.src = tile.file;
        picture.decode().catch(() => {}).then(() => setReady((done) => new Set(done).add(tile.file)));
      }
    };
    let last: ViewKey | null = null, flying = false;
    /** The barangay a finger has named but not yet opened. */
    let named: string | null = null;
    const hideTip = () => { named = null; tip.style.opacity = "0"; };
    const render = () => {
      vb = fit(vb);
      // The map moved under the label, so what it names may no longer be there.
      hideTip();
      map.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
      const w = vb.w;
      // Everything outside Maddela softens as you come closer, so the town stands out without a fill.
      veil.style.opacity = (0.26 * smooth(240, 60, w)).toFixed(3);
      map.style.setProperty("--pl", (0.3 + 0.25 * smooth(700, 250, w)).toFixed(2));
      map.style.setProperty("--mo", smooth(260, 150, w).toFixed(3));
      map.style.setProperty("--bo", smooth(130, 75, w).toFixed(3));
      // A close-up picture fades away before its edges would show as a square on the wider map.
      MAP_LAYERS.forEach((item, index) => {
        if (index < 1) return;
        const [x0, , x1] = boxOf(item.b), wide = index < 3 ? 1 : 1.5;
        map.style.setProperty(`--l${index}`, smooth((x1 - x0) * wide * 2, (x1 - x0) * wide * 1.05, w).toFixed(3));
      });
      map.dataset.level = w < 100 ? "brgy" : w < 210 ? "muni" : "prov";
      const r = size();
      for (const l of labels) {
        l.el.style.left = ((l.x - vb.x) / vb.w) * r.width + "px";
        l.el.style.top = ((l.y - vb.y) / vb.h) * r.height + "px";
        l.el.style.opacity = l.show(w) ? "1" : "0";
        l.el.style.visibility = l.show(w) ? "visible" : "hidden";
      }
      const near = VIEW_KEYS.reduce((best, key) => (Math.abs(Math.log(VIEWS[key].w / w)) < Math.abs(Math.log(VIEWS[best].w / w)) ? key : best), "philippines" as ViewKey);
      if (near !== last) { last = near; setActive(near); }
      // During a flight only its destination fetches pictures, so a phone skips the ones it flies past.
      if (!flying) want(vb);
    };

    // Flights keep one point (Maddela, or the town centre) steady on screen, so a jump reads as a zoom, not a drift.
    let anim = 0;
    const stop = () => { cancelAnimationFrame(anim); if (flying) { flying = false; want(vb); } };
    const flyTo = (target: View, ms = 1400) => {
      stop();
      tip.style.opacity = "0";
      const a = { ...vb }, b = fit(target), P = target.anchor ?? [b.x + b.w / 2, b.y + b.h / 2];
      want(b);
      if (reduced()) { vb = b; render(); return; }
      const fa = [(P[0] - a.x) / a.w, (P[1] - a.y) / a.h], fb = [(P[0] - b.x) / b.w, (P[1] - b.y) / b.h];
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / ms), e = ease(t);
        const w = Math.exp(Math.log(a.w) + (Math.log(b.w) - Math.log(a.w)) * e), h = (w * a.h) / a.w;
        const fx = fa[0] + (fb[0] - fa[0]) * e, fy = fa[1] + (fb[1] - fa[1]) * e;
        vb = { x: P[0] - fx * w, y: P[1] - fy * h, w, h };
        flying = t < 1;
        render();
        if (t < 1) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    };
    fly.current = (key) => { hideHint(); flyTo(key === "philippines" ? { ...VIEWS[key], x: VIEWS[key].x - (maxW() - VIEWS[key].w) / 2, w: maxW() } : VIEWS[key], 1500); };

    // For anyone who cannot pinch, scroll or double-click.
    zoom.current = (factor) => { hideHint(); flyTo({ ...vb, x: vb.x + (vb.w * (1 - factor)) / 2, y: vb.y + (vb.h * (1 - factor)) / 2, w: vb.w * factor, h: vb.h * factor }, 350); };

    const zoomAt = (factor: number, clientX: number, clientY: number) => {
      stop();
      tip.style.opacity = "0";
      const r = size(), fx = (clientX - r.left) / r.width, fy = (clientY - r.top) / r.height;
      const ux = vb.x + fx * vb.w, uy = vb.y + fy * vb.h;
      const w = Math.min(Math.max(vb.w * factor, minW(ux, uy)), maxW()), h = (w * vb.h) / vb.w;
      vb = { x: ux - fx * w, y: uy - fy * h, w, h };
      render();
    };

    let hinted = false;
    // A visitor's own move always wins: the opening flight is called off if it has not begun yet.
    let intro = 0;
    let seen: IntersectionObserver | undefined;
    const cancelIntro = () => { seen?.disconnect(); clearTimeout(intro); };
    const hideHint = () => { cancelIntro(); if (!hinted) { hinted = true; hint.style.opacity = "0"; } };
    const fmt = new Intl.NumberFormat("en-PH");
    const onHover = (e: PointerEvent) => {
      if (flying) return;
      const t = e.target as SVGElement, k = t.classList;
      if (!k || !(k.contains("p") || k.contains("m") || k.contains("b"))) { hideTip(); return; }
      const [name, sub, more] = tip.children as unknown as HTMLElement[];
      name.textContent = t.dataset.name ?? "";
      sub.textContent = k.contains("b") ? (t.dataset.pop ? words.current.people(fmt.format(Number(t.dataset.pop))) : "") : (t.dataset.prov ?? "");
      more.textContent = !k.contains("b") ? "" : e.pointerType === "touch" ? words.current.tapAgain : words.current.open;
      const r = box.getBoundingClientRect();
      // Kept inside the card, and under the finger or pointer when there is no room above.
      const x = e.clientX - r.left, y = e.clientY - r.top, half = tip.offsetWidth / 2 + 8;
      tip.style.left = Math.min(Math.max(x, half), Math.max(half, r.width - half)) + "px";
      tip.style.top = (y < tip.offsetHeight + 24 ? y + tip.offsetHeight + 40 : y) + "px";
      tip.style.opacity = "1";
    };

    // Drag with the main button (or one finger or pen); a second finger pinches.
    let engaged = false, moved = false, down: Element | null = null;
    let drag: { x: number; y: number; vb: View } | null = null, pinch: { d: number; w: number } | null = null;
    const pointers = new Map<number, PointerEvent>();
    const onDown = (e: PointerEvent) => {
      cancelIntro();
      if (e.button !== 0) return;
      stop(); engaged = true; moved = false; hideHint();
      down = e.target as Element;
      pointers.set(e.pointerId, e);
      if (pointers.size === 1) drag = { x: e.clientX, y: e.clientY, vb: { ...vb } };
      if (pointers.size === 2) { const [p, o] = [...pointers.values()]; pinch = { d: Math.hypot(p.clientX - o.clientX, p.clientY - o.clientY), w: vb.w }; drag = null; }
    };
    const onMove = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return onHover(e);
      pointers.set(e.pointerId, e);
      if (pinch && pointers.size === 2) {
        const [p, o] = [...pointers.values()];
        const d = Math.hypot(p.clientX - o.clientX, p.clientY - o.clientY);
        moved = true;
        zoomAt((pinch.w * pinch.d) / d / vb.w, (p.clientX + o.clientX) / 2, (p.clientY + o.clientY) / 2);
        return;
      }
      if (!drag) return;
      const r = size(), dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.abs(dx) + Math.abs(dy) > 3) {
        moved = true;
        box.classList.add("dragging");
        tip.style.opacity = "0";
        map.setPointerCapture(e.pointerId);
      }
      if (!moved) return;
      vb = { ...drag.vb, x: drag.vb.x - (dx * drag.vb.w) / r.width, y: drag.vb.y - (dy * drag.vb.h) / r.height };
      render();
    };
    const onUp = (e: PointerEvent) => {
      const was = pointers.has(e.pointerId);
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (!pointers.size) { drag = null; box.classList.remove("dragging"); }
      // A tap on a barangay opens its page; a drag that ends on one does not.
      if (was && e.type === "pointerup" && !moved && !pointers.size && down?.classList.contains("b") && down === e.target) {
        const slug = (down as SVGElement).dataset.slug ?? null;
        // A finger covers small barangays and cannot hover, so the first tap names it and the second opens it.
        if (e.pointerType === "touch" && named !== slug) { onHover(e); named = slug; }
        else router.push(`/government/barangays/${slug}/`);
      } else if (was && e.type === "pointerup" && !moved && !pointers.size && e.pointerType === "touch") onHover(e);
    };
    // Lifting a finger also leaves the map; the name it asked for stays until the next move.
    const onLeave = (e: PointerEvent) => { engaged = false; if (e.pointerType !== "touch") hideTip(); };
    const onMapLeave = (e: PointerEvent) => { if (e.pointerType !== "touch") hideTip(); };

    // Scroll moves the page until the visitor has engaged the map, or holds Ctrl.
    let toastTimer = 0;
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey || engaged)) {
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove("show"), 1400);
        return;
      }
      e.preventDefault(); hideHint();
      zoomAt(Math.exp(Math.max(-1, Math.min(1, e.deltaY * (e.deltaMode ? 0.05 : 0.0022)))), e.clientX, e.clientY);
    };
    const onDouble = (e: MouseEvent) => {
      e.preventDefault(); hideHint();
      const r = size(), ux = vb.x + ((e.clientX - r.left) / r.width) * vb.w, uy = vb.y + ((e.clientY - r.top) / r.height) * vb.h;
      const w = vb.w / (e.shiftKey ? 0.5 : 2.2), h = (w * vb.h) / vb.w;
      flyTo({ x: ux - w / 2, y: uy - h / 2, w, h, anchor: [ux, uy] }, 450);
    };
    const onKey = (e: KeyboardEvent) => {
      const r = size(), s = vb.w * 0.12;
      const pan: Record<string, [number, number]> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] };
      if (pan[e.key]) { e.preventDefault(); stop(); hideHint(); vb = { ...vb, x: vb.x + pan[e.key][0], y: vb.y + pan[e.key][1] }; render(); }
      else if (e.key === "+" || e.key === "=") { e.preventDefault(); hideHint(); zoomAt(1 / 1.5, r.left + r.width / 2, r.top + r.height / 2); }
      else if (e.key === "-" || e.key === "_") { e.preventDefault(); hideHint(); zoomAt(1.5, r.left + r.width / 2, r.top + r.height / 2); }
      else if (e.key === "0") { e.preventDefault(); flyTo(VIEWS.maddela, 700); }
    };

    map.addEventListener("pointerdown", onDown);
    map.addEventListener("pointermove", onMove);
    map.addEventListener("pointerup", onUp);
    map.addEventListener("pointercancel", onUp);
    map.addEventListener("wheel", onWheel, { passive: false });
    map.addEventListener("dblclick", onDouble);
    map.addEventListener("keydown", onKey);
    map.addEventListener("pointerleave", onMapLeave);
    box.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", render);
    render();
    // Opening flight, once the map is on screen: the Philippines, then down to Maddela. Any touch stops it.
    seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen?.disconnect();
      intro = window.setTimeout(() => flyTo(VIEWS.maddela, 2800), 300);
    }, { threshold: 0.4 });
    if (!reduced()) seen.observe(box);
    return () => {
      stop(); cancelIntro(); clearTimeout(toastTimer);
      map.removeEventListener("pointerdown", onDown);
      map.removeEventListener("pointermove", onMove);
      map.removeEventListener("pointerup", onUp);
      map.removeEventListener("pointercancel", onUp);
      map.removeEventListener("wheel", onWheel);
      map.removeEventListener("dblclick", onDouble);
      map.removeEventListener("keydown", onKey);
      map.removeEventListener("pointerleave", onMapLeave);
      box.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", render);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const picture = (file: string, b: Box) => {
    const [x0, y0, x1, y1] = boxOf(b);
    return ready.has(file) && <image key={file} className="hm-picture" href={file} x={x0} y={y0} width={x1 - x0} height={y1 - y0} preserveAspectRatio="none" />;
  };
  const layer = (index: number) => {
    const item = MAP_LAYERS[index];
    const tiles = item.tiles.map((tile) => picture(tile.file, tile.b));
    return item.feather ? <g key={item.id} mask={`url(#hm-h-${item.id})`} style={index < 1 ? undefined : { opacity: `var(--l${index}, 0)` }}><g mask={`url(#hm-v-${item.id})`}>{tiles}</g></g> : <g key={item.id}>{tiles}</g>;
  };

  return (
    <div className="hm-card" ref={card}>
      <svg className="hm-map" ref={svg} viewBox={`${v0.x} ${v0.y} ${v0.w} ${v0.h}`} tabIndex={0} role="application" data-level="prov" aria-label={copy.label}>
        <defs>
          {MAP_LAYERS.filter((item) => item.feather).map((item) => {
            const [x0, y0, x1, y1] = boxOf(item.b), f = item.feather;
            const stops = [[0, 0], [f, 1], [1 - f, 1], [1, 0]].map(([offset, on]) => <stop key={offset} offset={offset} stopColor={on ? "#fff" : "#000"} />);
            const frame = { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
            return (
              <Fragment key={item.id}>
                <linearGradient id={`hm-gh-${item.id}`} x1="0" x2="1" y1="0" y2="0">{stops}</linearGradient>
                <linearGradient id={`hm-gv-${item.id}`} x1="0" x2="0" y1="0" y2="1">{stops}</linearGradient>
                <mask id={`hm-h-${item.id}`} maskUnits="userSpaceOnUse" {...frame}><rect {...frame} fill={`url(#hm-gh-${item.id})`} /></mask>
                <mask id={`hm-v-${item.id}`} maskUnits="userSpaceOnUse" {...frame}><rect {...frame} fill={`url(#hm-gv-${item.id})`} /></mask>
              </Fragment>
            );
          })}
          <clipPath id="hm-land"><path d={core.land} /></clipPath>
        </defs>
        <rect className="hm-sea" x="-3000" y="-3000" width="8000" height="8000" />
        {layer(0)}
        <g clipPath="url(#hm-land)">{layer(1)}{layer(2)}</g>
        {layer(3)}
        {layer(4)}
        <path className="veil" d={`M-3000 -3000H5000V5000H-3000Z${core.maddela}`} />
        {outlines && (
          <>
            <g>{outlines.provinces.map(([name, d]) => <path key={name} className={name === "Quirino" ? "p q" : "p"} d={d} data-name={name} />)}</g>
            <g className="hm-munis">{outlines.munis.map(([name, prov, d]) => <path key={`${prov}-${name}-${d.length}`} className={name.startsWith("Maddela") || !name ? "m self" : "m"} d={d} data-name={name || undefined} data-prov={prov} />)}</g>
            <g className="hm-brgys">
              {outlines.barangays.map(([, d], index) => (
                <path key={barangays[index].slug} className="b" d={d} data-name={barangays[index].name} data-pop={barangays[index].population} data-slug={barangays[index].slug} />
              ))}
            </g>
          </>
        )}
        <path className="mad-under" d={core.maddela} />
        <path className="mad" d={core.maddela} />
      </svg>
      <div className="hm-labels" aria-hidden="true">
        <span className="hm-label is-plain">Quirino</span>
        <span className="hm-label is-town">Maddela</span>
      </div>
      <Link className="hm-pin" href="/contact/"><i aria-hidden="true" />{copy.hall}</Link>
      <div className="hm-tip" aria-hidden="true"><b /><span /><em /></div>
      <div className="hm-toast" aria-hidden="true">{copy.toast}</div>
      <div className="hm-zoom">
        <button type="button" aria-label={copy.zoomIn} onClick={() => zoom.current(0.55)}><i className="bi bi-plus-lg" aria-hidden="true" /></button>
        <button type="button" aria-label={copy.zoomOut} onClick={() => zoom.current(1 / 0.55)}><i className="bi bi-dash-lg" aria-hidden="true" /></button>
      </div>
      <div className="hm-bar">
        <div className="hm-places" role="group" aria-label={copy.goTo}>
          {VIEW_KEYS.map((key) => (
            <button key={key} type="button" aria-pressed={active === key} onClick={() => fly.current(key)}>{copy.views[key]}</button>
          ))}
        </div>
        <p className="hm-hint"><span className="hm-hint-mouse">{copy.hint}</span><span className="hm-hint-touch">{copy.hintTouch}</span></p>
      </div>
      <a className="hm-credit" href={CREDITS} target="_blank" rel="noopener noreferrer" title={copy.creditTitle}>{copy.credit}<span className="sr-only"> (opens in a new tab)</span></a>
    </div>
  );
}
