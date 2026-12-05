import { CONNECTORS, Connector, Diagram, Pin, Tone, TONES } from "@/lib/pins";
import { sfx } from "@/lib/sound";

const STEP = 10;

/** A pin as a coloured dot. A gap is drawn as an empty, crossed-out spot. */
function Dot({ pin, x, y, r = 3.3 }: { pin: Pin; x: number; y: number; r?: number }) {
  if (!pin) return (
    <g>
      <circle cx={x} cy={y} r={r} fill="none" stroke="#6b7079" strokeWidth={0.7} strokeDasharray="1.4 1" />
      <path d={`M${x - 1.6} ${y - 1.6} l3.2 3.2 m0 -3.2 l-3.2 3.2`} stroke="#6b7079" strokeWidth={0.7} />
    </g>
  );
  const [, tone] = pin;
  return tone === "nc"
    ? <circle cx={x} cy={y} r={r} fill="#15171a" stroke="#8a9099" strokeWidth={0.7} />
    : <circle cx={x} cy={y} r={r} fill={TONES[tone].color} stroke={tone === "gnd" ? "#8a9099" : "#00000055"} strokeWidth={0.7} />;
}

function PinLabel({ text, x, y, up }: { text: string; x: number; y: number; up: boolean }) {
  return (
    <text x={x} y={y} transform={`rotate(${up ? -55 : 55} ${x} ${y})`} fontSize={4.6} fontWeight={600} fill="currentColor"
      textAnchor="start" dominantBaseline="central" className="text-mute">{text}</text>
  );
}

function GridDiagram({ rows, small }: { rows: Pin[][]; small?: Pin[] }) {
  const cols = Math.max(...rows.map((r) => r.length));
  const top = 30, side = 8, smallH = small ? 9 : 0;
  const w = cols * STEP + side * 2, h = top + smallH + rows.length * STEP + 30;
  const y0 = top + smallH;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto h-auto w-full max-w-xl" role="img" aria-label="Pin layout">
      {small && (
        <g>
          <rect x={side + (cols * STEP) / 2 - 16} y={top - 2} width={32} height={smallH} rx={1.5} fill="#22252a" stroke="#4a4f57" strokeWidth={0.6} />
          {small.map((pin, i) => {
            const x = side + (cols * STEP) / 2 - 12 + i * 8;
            return <g key={i}><Dot pin={pin} x={x} y={top + 2.5} r={1.8} />{pin && <PinLabel text={pin[0]} x={x + 1} y={top - 4} up />}</g>;
          })}
        </g>
      )}
      <rect x={side - 3} y={y0 - 3} width={cols * STEP + 6} height={rows.length * STEP + 6} rx={2} fill="#22252a" stroke="#4a4f57" strokeWidth={0.7} />
      {rows.map((row, r) => row.map((pin, c) => {
        const x = side + c * STEP + STEP / 2, y = y0 + r * STEP + STEP / 2;
        // Names go above the top row and below the bottom one; a single row is named below.
        const above = r === 0 && rows.length > 1 && !small, below = r === rows.length - 1;
        return (
          <g key={`${r}-${c}`}>
            <Dot pin={pin} x={x} y={y} />
            {pin && above && <PinLabel text={pin[0]} x={x + 1} y={y - 6} up />}
            {pin && below && <PinLabel text={pin[0]} x={x + 1} y={y + 6} up={false} />}
          </g>
        );
      }))}
    </svg>
  );
}

function EdgeDiagram({ edges }: { edges: { label: string; notches: number[] }[] }) {
  const W = 180, H = 24, gap = 22;
  return (
    <svg viewBox={`0 0 ${W + 20} ${edges.length * (H + gap) + 6}`} className="mx-auto h-auto w-full max-w-xl" role="img" aria-label="Card edges and their notches">
      {edges.map((e, i) => {
        const y = 14 + i * (H + gap), x = 10;
        // The outline, with each notch cut up into the bottom edge.
        let d = `M${x} ${y} H${x + W} V${y + H}`;
        [...e.notches].sort((a, b) => b - a).forEach((n) => { const nx = x + W * n; d += ` H${nx + 2.5} V${y + H - 6} H${nx - 2.5} V${y + H}`; });
        d += ` H${x} Z`;
        const fingers = Math.floor(W / 3.2);
        return (
          <g key={e.label}>
            <text x={x} y={y - 4} fontSize={6} fontWeight={700} fill="currentColor">{e.label}</text>
            <path d={d} fill="#1f5c3a" stroke="#0f2e1d" strokeWidth={0.6} />
            {Array.from({ length: fingers }, (_, k) => {
              const fx = x + 2 + k * 3.2;
              if (e.notches.some((n) => Math.abs(fx + 0.9 - (x + W * n)) < 3.6)) return null;
              return <rect key={k} x={fx} y={y + H - 5} width={1.8} height={4.6} fill="#d4b35c" />;
            })}
            {e.notches.map((n) => <path key={n} d={`M${x + W * n} ${y + H + 7} v-5 m-2 2 l2 -2 l2 2`} stroke="var(--accent)" strokeWidth={0.9} fill="none" />)}
          </g>
        );
      })}
    </svg>
  );
}

function SocketDiagram() {
  const square = (x: number, kind: "lga" | "pga") => (
    <g>
      <rect x={x} y={8} width={72} height={72} rx={3} fill={kind === "lga" ? "#2e3238" : "#1f5c3a"} stroke={kind === "lga" ? "#b8bec7" : "#0f2e1d"} strokeWidth={1.2} />
      {Array.from({ length: 13 * 13 }, (_, k) => {
        const cx = x + 9 + (k % 13) * 4.5, cy = 17 + Math.floor(k / 13) * 4.5;
        if (kind === "lga" && cx > x + 27 && cx < x + 45 && cy > 35 && cy < 53) return null;
        return <circle key={k} cx={cx} cy={cy} r={kind === "lga" ? 0.9 : 1.2} fill={kind === "lga" ? "#d4b35c" : "#c9cdd3"} />;
      })}
      <path d={`M${x + 3} ${11} h8 l-8 8 z`} fill="#d4b35c" />
      <text x={x + 36} y={92} textAnchor="middle" fontSize={6.5} fontWeight={700} fill="currentColor">{kind === "lga" ? "LGA: pins in the socket" : "PGA: pins on the processor"}</text>
      <text x={x + 36} y={101} textAnchor="middle" fontSize={5} fill="currentColor" className="text-mute">{kind === "lga" ? "Intel, AMD AM5" : "AMD AM4 and older"}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 176 106" className="mx-auto h-auto w-full max-w-xl" role="img" aria-label="Two kinds of processor socket">
      {square(8, "lga")}
      {square(96, "pga")}
    </svg>
  );
}

function PinDiagram({ d }: { d: Diagram }) {
  if (d.kind === "edge") return <EdgeDiagram edges={d.edges} />;
  if (d.kind === "socket") return <SocketDiagram />;
  return <GridDiagram rows={d.rows} small={d.small} />;
}

/** The colours used by one connector, explained. */
function Key({ c }: { c: Connector }) {
  if (c.diagram.kind !== "grid") return (
    <p className="text-sm text-mute">{c.diagram.kind === "socket" ? "The gold triangle marks the corner that lines up with the triangle on the processor." : "The arrows point at the notches. A notch must meet the bump in the slot."}</p>
  );
  const pins = [...c.diagram.rows.flat(), ...(c.diagram.small ?? [])];
  const tones = [...new Set(pins.filter(Boolean).map((p) => p![1]))] as Tone[];
  const gap = pins.includes(null);
  return (
    <ul className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
      {tones.map((t) => (
        <li key={t} className="flex items-center gap-2">
          <span className="h-3 w-3 shrink-0 rounded-full border border-line" style={{ background: TONES[t].color }} />
          <span className="text-ink/80">{TONES[t].name}</span>
        </li>
      ))}
      {gap && (
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 shrink-0 rounded-full border border-dashed border-mute" />
          <span className="text-ink/80">Gap with no pin, so the plug only fits one way</span>
        </li>
      )}
    </ul>
  );
}

export default function PinsGuide({ id, onPick }: { id: string; onPick: (id: string) => void }) {
  const at = Math.max(0, CONNECTORS.findIndex((c) => c.id === id));
  const c = CONNECTORS[at];
  const go = (i: number) => { sfx.tick(); onPick(CONNECTORS[(i + CONNECTORS.length) % CONNECTORS.length].id); };
  const rows: [string, string][] = [["Where is it?", c.where], ["What does it carry?", c.what], ["The right way in", c.rightWay]];

  return (
    <section aria-label="Pins and plugs">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {CONNECTORS.map((o) => (
          <button key={o.id} onClick={() => { sfx.tick(); onPick(o.id); }} aria-pressed={o.id === c.id}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${o.id === c.id ? "bg-ink text-paper" : "border border-line bg-card text-ink hover:border-accent"}`}>
            {o.name}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div key={`d${c.id}`} className="rise panel self-start p-6 md:sticky md:top-16">
          <div className="text-sm font-medium text-accent">Plug {at + 1} of {CONNECTORS.length} · {c.nick}</div>
          <h2 className="mt-1 font-display text-3xl font-bold">{c.name}</h2>
          <div className="mt-5 rounded-xl border border-line bg-paper/40 p-4"><PinDiagram d={c.diagram} /></div>
          <div className="mt-4"><Key c={c} /></div>
          {c.legend && (
            <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm leading-relaxed">
              {c.legend.map(([k, v]) => <div key={k}><dt className="inline font-semibold">{k}: </dt><dd className="inline text-mute">{v}</dd></div>)}
            </dl>
          )}
        </div>

        <div className="space-y-4">
          <div key={c.id} className="rise panel p-6">
            <dl className="space-y-5 leading-relaxed">
              {rows.map(([title, text]) => (
                <div key={title}>
                  <dt className="font-display font-semibold">{title}</dt>
                  <dd className="mt-1 text-ink/80">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div key={`w${c.id}`} className="rise panel overflow-hidden p-6">
            <div className="hazard -mx-6 -mt-6 mb-4 h-1.5" />
            <h3 className="font-display font-semibold text-bad">If it goes wrong</h3>
            <p className="mt-1 leading-relaxed text-ink/80">{c.wrong}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => go(at - 1)} className="btn flex-1 bg-line px-4 py-3 text-ink">← {CONNECTORS[(at - 1 + CONNECTORS.length) % CONNECTORS.length].name}</button>
            <button onClick={() => go(at + 1)} className="btn flex-1 bg-accent px-4 py-3 text-on">{CONNECTORS[(at + 1) % CONNECTORS.length].name} →</button>
          </div>
          <p className="text-sm text-mute">Wire colours are the usual ones. Many new power supplies use all-black wires, so go by the plug&apos;s shape and label, not its colour.</p>
        </div>
      </div>
    </section>
  );
}
