import { BOARD_H, BOARD_W, Zone, ZONES } from "@/lib/board";
import { connectorById } from "@/lib/pins";
import { sfx } from "@/lib/sound";

const C = {
  pcb: "#16191d", trace: "#2a3038", slot: "#2e3238", groove: "#0b0c0e", metal: "#b8bec7", sink: "#4a5059",
  pin: "#d4b35c", chip: "#0c0d0f", white: "#d9dadd", label: "#eef0f3",
};

/** One area of the board, drawn roughly the way it looks for real. */
function Shape({ z }: { z: Zone }) {
  return (
    <>
      {z.boxes.map(([x, y, w, h], i) => {
        const tall = h > w;
        switch (z.kind) {
          case "socket":
            return (
              <g key={i}>
                <rect x={x} y={y} width={w} height={h} rx={2} fill={C.slot} stroke={C.metal} strokeWidth={1.2} />
                <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} fill="#2a2418" />
                <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} fill="url(#pads)" />
                <path d={`M${x + 9} ${y + 9} h6 l-6 6 z`} fill={C.pin} />
                <path d={`M${x + w - 3} ${y + 6} v${h - 12}`} stroke={C.metal} strokeWidth={1.6} strokeLinecap="round" />
              </g>
            );
          case "heatsink":
            return (
              <g key={i}>
                <rect x={x} y={y} width={w} height={h} rx={1.5} fill={C.sink} />
                {Array.from({ length: Math.floor((tall ? h : w) / 4) }, (_, k) => tall
                  ? <path key={k} d={`M${x + 1.5} ${y + 2 + k * 4} h${w - 3}`} stroke="#2f343b" strokeWidth={1} />
                  : <path key={k} d={`M${x + 2 + k * 4} ${y + 1.5} v${h - 3}`} stroke="#2f343b" strokeWidth={1} />)}
              </g>
            );
          case "ram":
            return (
              <g key={i}>
                {[0, 1, 2, 3].map((k) => (
                  <g key={k}>
                    <rect x={x + 2 + k * 8.4} y={y} width={5} height={h} rx={1} fill={C.slot} />
                    <path d={`M${x + 4.5 + k * 8.4} ${y + 6} v${h - 12}`} stroke={C.groove} strokeWidth={1.4} />
                    <rect x={x + 2 + k * 8.4} y={y} width={5} height={4} fill={C.white} />
                    <rect x={x + 2 + k * 8.4} y={y + h - 4} width={5} height={4} fill={C.white} />
                  </g>
                ))}
              </g>
            );
          case "slot":
            return (
              <g key={i}>
                <rect x={x} y={y} width={w} height={h} rx={1} fill={C.slot} stroke={z.id === "pcie16" ? C.metal : "none"} strokeWidth={0.9} />
                <path d={`M${x + 3} ${y + h / 2} h${w - 6}`} stroke={C.groove} strokeWidth={1.6} />
              </g>
            );
          case "power":
          case "header": {
            const [cols, rows] = z.grid ?? [0, 0];
            const across = tall ? rows : cols, down = tall ? cols : rows;
            return (
              <g key={i}>
                <rect x={x} y={y} width={w} height={h} rx={1} fill={z.kind === "power" ? C.white : "#24272c"} />
                {Array.from({ length: across * down }, (_, k) => {
                  const cx = x + (w / across) * ((k % across) + 0.5), cy = y + (h / down) * (Math.floor(k / across) + 0.5);
                  return <circle key={k} cx={cx} cy={cy} r={Math.min(w / across, h / down) * 0.28} fill={z.kind === "power" ? "#55585e" : C.pin} />;
                })}
              </g>
            );
          }
          case "chip":
            return <rect key={i} x={x} y={y} width={w} height={h} rx={1} fill={C.chip} stroke="#3a3f47" strokeWidth={0.6} />;
          case "rear":
            return (
              <g key={i}>
                <rect x={x} y={y} width={w} height={h} rx={1.5} fill="#7d838c" />
                {Array.from({ length: 8 }, (_, k) => <rect key={k} x={x + 3} y={y + 5 + k * 19.5} width={w - 6} height={13} rx={1} fill={k === 3 ? "#5b6068" : C.metal} />)}
              </g>
            );
          case "battery":
            return (
              <g key={i}>
                <circle cx={x + w / 2} cy={y + h / 2} r={w / 2} fill="#2b2e33" />
                <circle cx={x + w / 2} cy={y + h / 2} r={w / 2 - 2} fill="#c9cdd3" />
                <text x={x + w / 2} y={y + h / 2 + 2} textAnchor="middle" fontSize={5} fill="#4b5058" fontWeight={700}>+</text>
              </g>
            );
          case "holes":
            return (
              <g key={i}>
                <circle cx={x + w / 2} cy={y + h / 2} r={3.4} fill="#c9a94f" />
                <circle cx={x + w / 2} cy={y + h / 2} r={1.7} fill="#0a0a0a" />
              </g>
            );
        }
      })}
    </>
  );
}

function Label({ z }: { z: Zone }) {
  if (!z.short) return null;
  const [x, y, w, h] = z.boxes[0];
  const tall = h > w * 1.6;
  const big = Math.max(w, h) >= 18;
  // Small headers on the bottom edge get their name just above them.
  const cx = x + w / 2, cy = big ? y + h / 2 : y - 2.5;
  return (
    <text x={cx} y={cy} transform={tall && big ? `rotate(-90 ${cx} ${cy})` : undefined} textAnchor="middle" dominantBaseline="central"
      fontSize={big ? 6 : 4.4} fontWeight={700} fill={C.label} stroke={C.pcb} strokeWidth={2} paintOrder="stroke" className="pointer-events-none select-none">
      {z.short}
    </text>
  );
}

export function BoardMap({ selected, onPick }: { selected: string; onPick: (id: string) => void }) {
  return (
    <svg viewBox={`-6 -6 ${BOARD_W + 12} ${BOARD_H + 12}`} className="h-auto w-full" role="group" aria-label="Map of a motherboard. Choose an area to learn about it.">
      <defs>
        <pattern id="pads" width={2.6} height={2.6} patternUnits="userSpaceOnUse"><circle cx={1.3} cy={1.3} r={0.55} fill={C.pin} /></pattern>
      </defs>
      <rect x={0} y={0} width={BOARD_W} height={BOARD_H} rx={4} fill={C.pcb} stroke="#000" strokeWidth={0.8} />
      {/* A few copper traces, just for the look. */}
      <path d="M60 100 V140 H190 V175 M120 94 V108 M180 70 H215 M100 160 V190 H40 V240 M170 236 V270 H200 M50 30 H58" fill="none" stroke={C.trace} strokeWidth={1.2} />
      {ZONES.map((z) => {
        const on = z.id === selected;
        return (
          <g key={z.id} role="button" tabIndex={0} aria-label={z.name} aria-pressed={on}
            onClick={() => onPick(z.id)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(z.id); } }}
            className="group cursor-pointer outline-none">
            <Shape z={z} />
            {z.boxes.map(([x, y, w, h], i) => (
              <rect key={i} x={x - 1.5} y={y - 1.5} width={w + 3} height={h + 3} rx={2.5} fill="transparent"
                className={on ? "board-on" : "stroke-transparent transition group-hover:stroke-[color:var(--accent)] group-focus-visible:stroke-[color:var(--accent)]"} strokeWidth={1.2} />
            ))}
          </g>
        );
      })}
      {ZONES.map((z) => <Label key={z.id} z={z} />)}
    </svg>
  );
}

export default function BoardTour({ zone, onZone, onPins }: { zone: string; onZone: (id: string) => void; onPins: (id: string) => void }) {
  const at = Math.max(0, ZONES.findIndex((z) => z.id === zone));
  const z = ZONES[at];
  const pins = z.pins ? connectorById(z.pins) : undefined;
  const go = (i: number) => { sfx.tick(); onZone(ZONES[(i + ZONES.length) % ZONES.length].id); };
  const rows: [string, string][] = [["Where to find it", z.spot], ["What it does", z.what], ["What plugs in", z.plugs]];

  return (
    <section aria-label="Motherboard tour" className="grid gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="panel self-start p-3 md:sticky md:top-16">
        <BoardMap selected={z.id} onPick={(id) => { sfx.tick(); onZone(id); }} />
        <p className="pb-1 pt-2 text-center text-xs text-mute">Tap any area of the board. The back panel is on the left, as it sits in a tower case.</p>
      </div>

      <div className="space-y-4">
        <div key={z.id} className="rise panel p-6">
          <div className="text-sm font-medium text-accent">Area {at + 1} of {ZONES.length}</div>
          <h2 className="mt-1 font-display text-3xl font-bold">{z.name}</h2>
          <dl className="mt-5 space-y-5 leading-relaxed">
            {rows.map(([title, text]) => (
              <div key={title}>
                <dt className="font-display font-semibold">{title}</dt>
                <dd className="mt-1 text-ink/80">{text}</dd>
              </div>
            ))}
          </dl>
          {pins && (
            <button onClick={() => { sfx.tick(); onPins(pins.id); }} className="btn mt-6 bg-line px-5 py-2.5 text-sm text-ink">
              See its pins: {pins.name} →
            </button>
          )}
        </div>
        {z.careful && (
          <div key={`c${z.id}`} className="rise panel overflow-hidden p-6">
            <div className="hazard -mx-6 -mt-6 mb-4 h-1.5" />
            <h3 className="font-display font-semibold text-bad">Be careful!</h3>
            <p className="mt-1 leading-relaxed text-ink/80">{z.careful}</p>
          </div>
        )}
        <div className="flex gap-3">
          <button onClick={() => go(at - 1)} className="btn flex-1 bg-line px-4 py-3 text-ink">← {ZONES[(at - 1 + ZONES.length) % ZONES.length].name}</button>
          <button onClick={() => go(at + 1)} className="btn flex-1 bg-accent px-4 py-3 text-on">{ZONES[(at + 1) % ZONES.length].name} →</button>
        </div>
        <div className="panel p-5">
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-accent">Every area</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {ZONES.map((o) => (
              <button key={o.id} onClick={() => { sfx.tick(); onZone(o.id); }} aria-pressed={o.id === z.id}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${o.id === z.id ? "bg-ink text-paper" : "border border-line bg-card hover:border-accent"}`}>
                {o.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
