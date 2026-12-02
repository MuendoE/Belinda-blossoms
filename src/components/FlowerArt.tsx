// Procedural bouquet illustrations. Pure SVG with no hooks, so it renders in
// server and client components alike.
import type { CSSProperties, ReactNode } from "react";
import {
  parseArt,
  seededRandom,
  shade,
  type ArtRecipe,
  type BloomType,
  type ExtraKind,
  type GoodieKind,
} from "@/lib/art";

const LEAF = "#4F8058";
const LEAF_DARK = "#2F5D3E";
const STEM = "#5F8D50";

const f = (n: number) => Number(n.toFixed(1));

type Rand = () => number;

type Props = {
  art: string | ArtRecipe;
  seed: string;
  className?: string;
  /** Play the bloom-in animation (respects prefers-reduced-motion via CSS). */
  animate?: boolean;
  title?: string;
  /** Product photo. When set it's shown instead of the illustration, filling the same box. */
  image?: string | null;
};

export function FlowerArt({ art, seed, className, animate, title, image }: Props) {
  if (image) {
    // Padding only makes sense around the illustration; the photo fills its frame.
    const fill = (className ?? "").split(/\s+/).filter((c) => c && !/^p[xytrbl]?-/.test(c)).join(" ");
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={image} alt={title ?? ""} className={`${fill} object-cover`} loading="lazy" decoding="async" />
    );
  }
  const recipe = typeof art === "string" ? parseArt(art) : art;
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      data-animate={animate ? "" : undefined}
      overflow="visible"
    >
      {recipe.c === "extra" ? <Extra kind={recipe.k ?? "card"} colour={recipe.w} /> : <Arrangement recipe={recipe} seed={seed} />}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Shapes                                                              */
/* ------------------------------------------------------------------ */

/** A pointed petal from the origin up to (0, -len). */
function lens(len: number, w: number) {
  return `M0,0 C${f(w)},${f(-len * 0.35)} ${f(w * 0.7)},${f(-len * 0.85)} 0,${f(-len)} C${f(-w * 0.7)},${f(-len * 0.85)} ${f(-w)},${f(-len * 0.35)} 0,0Z`;
}

/** A circle with scalloped edges. */
function scallop(rad: number, n: number, k = 1.16, phase = 0) {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2 + phase;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (i === 0) {
      d += `M${f(x)},${f(y)}`;
      continue;
    }
    const am = ((i - 0.5) / n) * Math.PI * 2 + phase;
    d += ` Q${f(Math.cos(am) * rad * k)},${f(Math.sin(am) * rad * k)} ${f(x)},${f(y)}`;
  }
  return d + "Z";
}

function PetalRing({
  n, len, w, fill, stroke, offset = 0, start = 0, sw = 0.6,
}: { n: number; len: number; w: number; fill: string; stroke: string; offset?: number; start?: number; sw?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <path
          key={i}
          d={lens(len - start, w)}
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          transform={`rotate(${f(offset + (360 / n) * i)}) translate(0,${f(-start)})`}
        />
      ))}
    </g>
  );
}

function Leaf({ x, y, rot, len, w, fill }: { x: number; y: number; rot: number; len: number; w: number; fill: string }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(rot)})`}>
      <path d={lens(len, w)} fill={fill} />
      <path d={`M0,0 L0,${f(-len * 0.9)}`} stroke={shade(fill, -0.25)} strokeWidth={0.8} />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Blooms                                                              */
/* ------------------------------------------------------------------ */

const SIZE: Partial<Record<BloomType, number>> = {
  sunflower: 1.12, protea: 1.28, hydrangea: 1.3, peony: 1.15, lily: 1.15, strelitzia: 1.3,
  agapanthus: 1.15, daisy: 0.82, carnation: 0.88, ranunculus: 0.92, lisianthus: 0.86,
  freesia: 0.8, orchid: 0.92, tulip: 0.95, rose: 0.96, dahlia: 1.06, succulent: 1.0,
};

/** Blooms that should stay roughly upright. */
const UPRIGHT = new Set<BloomType>(["tulip", "protea", "calla", "strelitzia", "pincushion", "freesia"]);

function Bloom({ type, r, c, seed }: { type: BloomType; r: number; c: string; seed: string }): ReactNode {
  const rand = seededRandom(seed);
  const d = shade(c, -0.24);
  const l = shade(c, 0.16);
  switch (type) {
    case "rose":
      return (
        <g>
          <path d={scallop(r, 7, 1.12)} fill={d} />
          <path d={scallop(r * 0.86, 6, 1.12, 0.4)} fill={c} />
          <path d={scallop(r * 0.6, 5, 1.16, 1.1)} fill={l} stroke={d} strokeWidth={r * 0.05} />
          <path
            d={`M${f(-r * 0.05)},${f(r * 0.05)} C${f(r * 0.2)},${f(-r * 0.25)} ${f(r * 0.4)},${f(r * 0.05)} ${f(r * 0.2)},${f(r * 0.28)} C${f(-r * 0.05)},${f(r * 0.5)} ${f(-r * 0.42)},${f(r * 0.3)} ${f(-r * 0.38)},${f(-r * 0.02)} C${f(-r * 0.34)},${f(-r * 0.36)} ${f(r * 0.05)},${f(-r * 0.5)} ${f(r * 0.32)},${f(-r * 0.36)}`}
            fill="none"
            stroke={shade(c, -0.42)}
            strokeWidth={r * 0.07}
            strokeLinecap="round"
          />
        </g>
      );
    case "tulip":
      return (
        <g>
          <path
            d={`M${f(-r * 0.55)},${f(r * 0.1)} C${f(-r * 0.68)},${f(-r * 0.6)} ${f(-r * 0.36)},${f(-r * 0.98)} ${f(-r * 0.14)},${f(-r * 0.55)} L0,${f(-r * 0.98)} L${f(r * 0.14)},${f(-r * 0.55)} C${f(r * 0.36)},${f(-r * 0.98)} ${f(r * 0.68)},${f(-r * 0.6)} ${f(r * 0.55)},${f(r * 0.1)} C${f(r * 0.45)},${f(r * 0.62)} ${f(-r * 0.45)},${f(r * 0.62)} ${f(-r * 0.55)},${f(r * 0.1)}Z`}
            fill={c}
            stroke={d}
            strokeWidth={r * 0.05}
          />
          <path d={`M0,${f(-r * 0.7)} C${f(r * 0.26)},${f(-r * 0.3)} ${f(r * 0.2)},${f(r * 0.3)} 0,${f(r * 0.5)}`} fill="none" stroke={d} strokeWidth={r * 0.05} />
          <path d={`M${f(-r * 0.32)},${f(-r * 0.4)} C${f(-r * 0.36)},${f(-r * 0.1)} ${f(-r * 0.3)},${f(r * 0.2)} ${f(-r * 0.18)},${f(r * 0.36)}`} fill="none" stroke={l} strokeWidth={r * 0.08} strokeLinecap="round" />
        </g>
      );
    case "sunflower":
      return (
        <g>
          <PetalRing n={18} len={r} w={r * 0.2} fill={shade(c, -0.08)} stroke={d} start={r * 0.2} offset={10} />
          <PetalRing n={18} len={r * 0.86} w={r * 0.19} fill={c} stroke={d} start={r * 0.2} />
          <circle r={r * 0.44} fill="#5A3A1C" />
          <circle r={r * 0.3} fill="#3E2712" />
          {Array.from({ length: 10 }, (_, i) => {
            const a = i * 2.4;
            const rr = r * 0.32 * Math.sqrt((i + 0.5) / 10);
            return <circle key={i} cx={f(Math.cos(a) * rr)} cy={f(Math.sin(a) * rr)} r={f(r * 0.035)} fill="#8A6234" />;
          })}
        </g>
      );
    case "gerbera":
      return (
        <g>
          <PetalRing n={22} len={r} w={r * 0.13} fill={c} stroke={d} start={r * 0.18} sw={0.4} />
          <PetalRing n={22} len={r * 0.72} w={r * 0.11} fill={l} stroke={d} start={r * 0.16} offset={8} sw={0.4} />
          <circle r={r * 0.27} fill="#4A3B1F" />
          <circle r={r * 0.27} fill="none" stroke="#B4943B" strokeWidth={r * 0.06} strokeDasharray={`${f(r * 0.04)} ${f(r * 0.05)}`} />
        </g>
      );
    case "daisy":
      return (
        <g>
          <PetalRing n={16} len={r} w={r * 0.17} fill={c} stroke={shade(c, -0.14)} start={r * 0.18} sw={0.5} />
          <circle r={r * 0.3} fill="#F2B705" />
          <circle r={r * 0.3} fill="none" stroke="#D18F05" strokeWidth={r * 0.08} strokeDasharray={`${f(r * 0.05)} ${f(r * 0.06)}`} />
        </g>
      );
    case "chrysanthemum":
      return (
        <g>
          <PetalRing n={26} len={r} w={r * 0.11} fill={d} stroke={shade(c, -0.36)} sw={0.3} />
          <PetalRing n={20} len={r * 0.8} w={r * 0.11} fill={c} stroke={d} offset={7} sw={0.3} />
          <PetalRing n={14} len={r * 0.54} w={r * 0.1} fill={l} stroke={d} offset={3} sw={0.3} />
          <circle r={r * 0.16} fill={shade(c, 0.3)} />
        </g>
      );
    case "dahlia":
      return (
        <g>
          <PetalRing n={16} len={r} w={r * 0.24} fill={d} stroke={shade(c, -0.4)} sw={0.4} />
          <PetalRing n={14} len={r * 0.78} w={r * 0.22} fill={c} stroke={d} offset={11} sw={0.4} />
          <PetalRing n={10} len={r * 0.52} w={r * 0.2} fill={l} stroke={d} offset={5} sw={0.4} />
          <circle r={r * 0.14} fill={shade(c, 0.32)} />
        </g>
      );
    case "protea":
      return (
        <g>
          {[-140, -120, 120, 140].map((a) => (
            <path key={a} d={lens(r * 0.9, r * 0.3)} fill={shade(c, -0.3)} transform={`rotate(${a})`} />
          ))}
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              d={lens(r, r * 0.27)}
              fill={i % 2 ? c : l}
              stroke={d}
              strokeWidth={r * 0.035}
              transform={`rotate(${-85 + i * 17}) translate(0,${f(-r * 0.08)})`}
            />
          ))}
          <ellipse cy={f(-r * 0.12)} rx={f(r * 0.48)} ry={f(r * 0.42)} fill="#F4E5EA" stroke="#D8BAC5" strokeWidth={r * 0.03} />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${f(-r * 0.36 + i * r * 0.09)},${f(-r * 0.4)} l0,${f(r * 0.48)}`} stroke="#E2C6D0" strokeWidth={r * 0.025} />
          ))}
        </g>
      );
    case "pincushion": {
      const spikes = 24;
      return (
        <g>
          <circle cy={f(r * 0.18)} r={r * 0.42} fill={shade(c, -0.18)} />
          {Array.from({ length: spikes }, (_, i) => {
            const a = (-160 + (320 / (spikes - 1)) * i - 90) * (Math.PI / 180);
            const x = Math.cos(a) * r;
            const y = Math.sin(a) * r * 0.95;
            const cx = Math.cos(a + 0.25) * r * 0.5;
            const cy = Math.sin(a + 0.25) * r * 0.5;
            return (
              <g key={i}>
                <path d={`M0,${f(r * 0.1)} Q${f(cx)},${f(cy)} ${f(x)},${f(y)}`} fill="none" stroke={c} strokeWidth={r * 0.06} strokeLinecap="round" />
                <circle cx={f(x)} cy={f(y)} r={f(r * 0.07)} fill={shade(c, -0.38)} />
              </g>
            );
          })}
          <circle cy={f(r * 0.1)} r={r * 0.26} fill={l} />
        </g>
      );
    }
    case "lily":
      return (
        <g>
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 60 + (i % 2 ? 0 : 6)})`}>
              <path d={lens(r, r * 0.3)} fill={i % 2 ? c : l} stroke={d} strokeWidth={r * 0.03} />
              <path d={`M0,0 L0,${f(-r * 0.85)}`} stroke={d} strokeWidth={r * 0.03} />
              {c.toLowerCase() !== "#ffffff" &&
                [0.35, 0.5, 0.62].map((t) => (
                  <circle key={t} cx={f(t * r * 0.12)} cy={f(-t * r)} r={f(r * 0.025)} fill={shade(c, -0.5)} />
                ))}
            </g>
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <g key={`s${i}`} transform={`rotate(${30 + i * 60})`}>
              <path d={`M0,0 L0,${f(-r * 0.55)}`} stroke="#9DB66A" strokeWidth={r * 0.025} />
              <ellipse cy={f(-r * 0.58)} rx={f(r * 0.04)} ry={f(r * 0.09)} fill="#8A4B22" />
            </g>
          ))}
          <circle r={r * 0.08} fill="#C8D98E" />
        </g>
      );
    case "calla":
      return (
        <g>
          <path
            d={`M${f(-r * 0.32)},${f(r * 0.62)} C${f(-r * 0.62)},${f(-r * 0.1)} ${f(-r * 0.42)},${f(-r * 0.82)} ${f(r * 0.1)},${f(-r * 0.98)} C${f(r * 0.62)},${f(-r * 0.9)} ${f(r * 0.72)},${f(-r * 0.3)} ${f(r * 0.32)},${f(r * 0.62)}Z`}
            fill={c}
            stroke={d}
            strokeWidth={r * 0.04}
          />
          <path d={`M${f(-r * 0.2)},${f(-r * 0.5)} C${f(0)},${f(-r * 0.72)} ${f(r * 0.32)},${f(-r * 0.62)} ${f(r * 0.38)},${f(-r * 0.45)}`} fill="none" stroke={d} strokeWidth={r * 0.04} />
          <path d={`M0,${f(r * 0.4)} L${f(r * 0.04)},${f(-r * 0.35)}`} stroke="#F2C230" strokeWidth={r * 0.13} strokeLinecap="round" />
          <path d={`M${f(-r * 0.12)},${f(r * 0.6)} L${f(-r * 0.1)},${f(r * 1.0)}`} stroke={STEM} strokeWidth={r * 0.1} />
        </g>
      );
    case "orchid":
      return (
        <g>
          {[0, 125, 235].map((a) => (
            <ellipse key={a} cy={f(-r * 0.48)} rx={f(r * 0.18)} ry={f(r * 0.48)} fill={c} stroke={d} strokeWidth={r * 0.03} transform={`rotate(${a})`} />
          ))}
          <ellipse cx={f(-r * 0.42)} cy={f(-r * 0.04)} rx={f(r * 0.42)} ry={f(r * 0.38)} fill={l} stroke={d} strokeWidth={r * 0.03} />
          <ellipse cx={f(r * 0.42)} cy={f(-r * 0.04)} rx={f(r * 0.42)} ry={f(r * 0.38)} fill={l} stroke={d} strokeWidth={r * 0.03} />
          <path d={`M0,0 C${f(r * 0.26)},${f(r * 0.16)} ${f(r * 0.22)},${f(r * 0.52)} 0,${f(r * 0.56)} C${f(-r * 0.22)},${f(r * 0.52)} ${f(-r * 0.26)},${f(r * 0.16)} 0,0Z`} fill={shade(c, -0.4)} />
          <circle r={r * 0.11} fill="#F7D774" />
        </g>
      );
    case "carnation": {
      const pts = (rad: number, n: number) =>
        Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2;
          const rr = rad * (i % 2 ? 0.84 + rand() * 0.06 : 1);
          return `${f(Math.cos(a) * rr)},${f(Math.sin(a) * rr)}`;
        }).join(" ");
      return (
        <g>
          <polygon points={pts(r, 34)} fill={c} stroke={d} strokeWidth={r * 0.04} />
          <polygon points={pts(r * 0.66, 26)} fill={l} stroke={d} strokeWidth={r * 0.04} />
          <polygon points={pts(r * 0.36, 16)} fill={c} stroke={d} strokeWidth={r * 0.04} />
        </g>
      );
    }
    case "peony":
      return (
        <g>
          <path d={scallop(r, 8, 1.14)} fill={d} />
          <path d={scallop(r * 0.84, 8, 1.14, 0.3)} fill={c} />
          <path d={scallop(r * 0.64, 7, 1.16, 0.8)} fill={l} />
          <path d={scallop(r * 0.44, 6, 1.18, 0.2)} fill={c} />
          <path d={scallop(r * 0.24, 5, 1.2, 1)} fill={shade(c, 0.3)} />
        </g>
      );
    case "ranunculus":
      return (
        <g>
          {[1, 0.8, 0.6, 0.42, 0.24].map((t, i) => (
            <circle key={t} r={r * t} fill={i % 2 ? l : c} stroke={d} strokeWidth={r * 0.035} />
          ))}
          <circle r={r * 0.1} fill="#5F7A3A" />
        </g>
      );
    case "hydrangea":
      return (
        <g>
          <circle r={r} fill={d} />
          {Array.from({ length: 17 }, (_, i) => {
            const rr = r * 0.8 * Math.sqrt((i + 0.5) / 17);
            const a = i * 2.39996;
            return (
              <g key={i} transform={`translate(${f(Math.cos(a) * rr)} ${f(Math.sin(a) * rr)}) rotate(${i * 23})`}>
                {[0, 90, 180, 270].map((p) => (
                  <ellipse key={p} cy={f(-r * 0.11)} rx={f(r * 0.1)} ry={f(r * 0.12)} fill={i % 3 ? c : l} transform={`rotate(${p})`} />
                ))}
                <circle r={f(r * 0.035)} fill={shade(c, -0.35)} />
              </g>
            );
          })}
        </g>
      );
    case "agapanthus":
      return (
        <g>
          {Array.from({ length: 22 }, (_, i) => {
            const a = (i / 22) * Math.PI * 2 + 0.2;
            const rr = r * (0.62 + (i % 3) * 0.12);
            const x = Math.cos(a) * rr;
            const y = Math.sin(a) * rr;
            return (
              <g key={i}>
                <path d={`M0,0 L${f(x)},${f(y)}`} stroke="#7AA266" strokeWidth={r * 0.035} />
                <ellipse cx={f(x)} cy={f(y)} rx={f(r * 0.17)} ry={f(r * 0.08)} fill={i % 2 ? c : l} transform={`rotate(${f((a * 180) / Math.PI)} ${f(x)} ${f(y)})`} />
              </g>
            );
          })}
          <circle r={r * 0.1} fill="#7AA266" />
        </g>
      );
    case "lisianthus":
    case "freesia":
      return (
        <g>
          {Array.from({ length: 5 }, (_, i) => (
            <circle key={i} cy={f(-r * 0.42)} r={r * 0.5} fill={c} stroke={d} strokeWidth={r * 0.04} transform={`rotate(${i * 72})`} />
          ))}
          <circle r={r * 0.36} fill={l} />
          <circle r={r * 0.13} fill={type === "freesia" ? "#E8B730" : shade(c, -0.35)} />
        </g>
      );
    case "poppy":
      return (
        <g>
          {[45, 135, 225, 315].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <circle cy={f(-r * 0.4)} r={r * 0.58} fill={a % 90 === 45 && a > 180 ? l : c} stroke={d} strokeWidth={r * 0.03} />
              <path d={`M0,${f(-r * 0.2)} L${f(r * 0.1)},${f(-r * 0.8)} M0,${f(-r * 0.2)} L${f(-r * 0.15)},${f(-r * 0.75)}`} stroke={d} strokeWidth={r * 0.025} />
            </g>
          ))}
          <circle r={r * 0.22} fill="#2E2B22" />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M0,0 L0,${f(-r * 0.2)}`} stroke="#F4E3A1" strokeWidth={r * 0.03} transform={`rotate(${i * 45})`} />
          ))}
        </g>
      );
    case "strelitzia":
      return (
        <g>
          <path d={`M${f(-r * 0.1)},${f(r * 0.1)} L${f(-r * 0.2)},${f(r * 1.2)}`} stroke={STEM} strokeWidth={r * 0.1} />
          {[-28, -8, 12].map((a, i) => (
            <path key={a} d={lens(r * (0.95 - i * 0.08), r * 0.14)} fill={i === 1 ? "#F6A33B" : "#F08A24"} transform={`translate(${f(r * 0.05)} ${f(-r * 0.02)}) rotate(${a})`} />
          ))}
          <path d={lens(r * 0.68, r * 0.08)} fill="#3E5BB5" transform={`translate(${f(r * 0.15)} 0) rotate(28)`} />
          <path
            d={`M${f(-r * 0.95)},${f(r * 0.2)} Q${f(-r * 0.1)},${f(r * 0.5)} ${f(r * 1.05)},${f(-r * 0.05)} Q${f(-r * 0.05)},${f(r * 0.16)} ${f(-r * 0.95)},${f(r * 0.2)}Z`}
            fill="#4B6E52"
            stroke="#5B3F6E"
            strokeWidth={r * 0.05}
          />
        </g>
      );
    case "succulent":
      return (
        <g>
          <PetalRing n={10} len={r} w={r * 0.32} fill={c} stroke={d} sw={0.6} />
          <PetalRing n={8} len={r * 0.7} w={r * 0.28} fill={l} stroke={d} offset={22} sw={0.6} />
          <PetalRing n={6} len={r * 0.42} w={r * 0.22} fill={shade(c, 0.32)} stroke={d} offset={10} sw={0.6} />
        </g>
      );
    default:
      return <circle r={r} fill={c} stroke={d} />;
  }
}

/* Spikes, fillers and foliage ----------------------------------------- */

function Spike({ h, c, type }: { h: number; c: string; type: BloomType }) {
  const n = Math.round(h / 4.5);
  const big = type === "stock";
  return (
    <g>
      <path d={`M0,0 L0,${f(-h)}`} stroke={STEM} strokeWidth={1.6} />
      {Array.from({ length: n }, (_, i) => {
        const y = -h * 0.25 - (i / n) * h * 0.75;
        const side = i % 2 ? 1 : -1;
        const s = 1 - (i / n) * 0.45;
        return big ? (
          <circle key={i} cx={f(side * 3 * s)} cy={f(y)} r={f(4.2 * s)} fill={i % 3 ? c : shade(c, 0.18)} stroke={shade(c, -0.2)} strokeWidth={0.4} />
        ) : (
          <ellipse key={i} cx={f(side * 2.4 * s)} cy={f(y)} rx={f(2.4 * s)} ry={f(3.6 * s)} fill={i % 3 ? c : shade(c, -0.15)} />
        );
      })}
    </g>
  );
}

function Gypsophila({ seed, c }: { seed: string; c: string }) {
  const rand = seededRandom(seed);
  return (
    <g>
      {Array.from({ length: 8 }, (_, i) => {
        const x = (rand() - 0.5) * 22;
        const y = (rand() - 0.5) * 18;
        return (
          <g key={i}>
            <path d={`M0,6 L${f(x)},${f(y)}`} stroke="#9CB28C" strokeWidth={0.6} />
            <circle cx={f(x)} cy={f(y)} r={f(1.8 + rand() * 1.2)} fill={c} stroke="#D9D6CC" strokeWidth={0.4} />
          </g>
        );
      })}
    </g>
  );
}

function Foliage({ type, len, c }: { type: BloomType; len: number; c: string }) {
  if (type === "eucalyptus") {
    const n = Math.round(len / 8);
    return (
      <g>
        <path d={`M0,0 Q4,${f(-len * 0.5)} 0,${f(-len)}`} stroke="#6F8A7C" strokeWidth={1.2} fill="none" />
        {Array.from({ length: n }, (_, i) => {
          const y = -((i + 0.6) / n) * len;
          const side = i % 2 ? 1 : -1;
          return <circle key={i} cx={f(side * 5)} cy={f(y)} r={f(5.2 - (i / n) * 2)} fill={c} stroke="#6F8A7C" strokeWidth={0.5} />;
        })}
      </g>
    );
  }
  if (type === "monstera") {
    return (
      <g>
        <path d={`M0,0 C${f(len * 0.55)},${f(-len * 0.2)} ${f(len * 0.5)},${f(-len * 0.95)} 0,${f(-len)} C${f(-len * 0.5)},${f(-len * 0.95)} ${f(-len * 0.55)},${f(-len * 0.2)} 0,0Z`} fill={c} />
        <path d={`M0,0 L0,${f(-len * 0.95)}`} stroke={shade(c, 0.25)} strokeWidth={1} />
        {[0.3, 0.5, 0.7].map((t) => (
          <g key={t}>
            <path d={`M0,${f(-len * t)} L${f(len * 0.36)},${f(-len * (t + 0.12))}`} stroke={shade(c, 0.3)} strokeWidth={1.4} />
            <path d={`M0,${f(-len * t)} L${f(-len * 0.36)},${f(-len * (t + 0.12))}`} stroke={shade(c, 0.3)} strokeWidth={1.4} />
          </g>
        ))}
      </g>
    );
  }
  // fynbos / restio sprays
  const n = Math.round(len / 3.2);
  return (
    <g>
      <path d={`M0,0 L0,${f(-len)}`} stroke={shade(c, -0.2)} strokeWidth={1} />
      {Array.from({ length: n }, (_, i) => {
        const y = -((i + 0.5) / n) * len;
        const side = i % 2 ? 1 : -1;
        const l = 6 * (1 - i / n) + 2;
        return <path key={i} d={`M0,${f(y)} l${f(side * l)},${f(-l * 0.8)}`} stroke={c} strokeWidth={1.1} strokeLinecap="round" />;
      })}
    </g>
  );
}

const FOLIAGE = new Set<BloomType>(["eucalyptus", "monstera", "fynbos"]);
const SPIKES = new Set<BloomType>(["lavender", "stock"]);

/* ------------------------------------------------------------------ */
/* Arrangement layout                                                  */
/* ------------------------------------------------------------------ */

type Head = { type: BloomType; c: string; x: number; y: number; r: number; rot: number };

type Dome = { cx: number; cy: number; rx: number; ry: number };

const DOMES: Record<string, Dome> = {
  wrap: { cx: 100, cy: 80, rx: 56, ry: 44 },
  vase: { cx: 100, cy: 80, rx: 54, ry: 42 },
  box: { cx: 100, cy: 104, rx: 56, ry: 24 },
  basket: { cx: 100, cy: 116, rx: 46, ry: 12 },
  pot: { cx: 100, cy: 92, rx: 42, ry: 34 },
  jar: { cx: 100, cy: 98, rx: 40, ry: 30 },
  spray: { cx: 100, cy: 100, rx: 76, ry: 26 },
};

function layoutHeads(list: [BloomType, string][], dome: Dome, rand: Rand): Head[] {
  const n = list.length;
  if (n === 0) return [];
  const base = Math.max(8, Math.min(30, Math.sqrt((dome.rx * dome.ry) / n) * 1.08));
  // Bigger statement blooms sit nearer the centre of the spiral.
  const ordered = list
    .map((item) => ({ item, key: (SIZE[item[0]] ?? 1) + rand() * 0.25 }))
    .sort((a, b) => b.key - a.key)
    .map((x) => x.item);
  const phase = rand() * Math.PI * 2;
  const heads = ordered.map(([type, c], i) => {
    const t = Math.sqrt((i + 0.5) / n);
    const a = i * 2.39996 + phase;
    const jitter = () => (rand() - 0.5) * base * 0.25;
    return {
      type,
      c,
      x: dome.cx + Math.cos(a) * t * dome.rx * 0.84 + jitter(),
      y: dome.cy + Math.sin(a) * t * dome.ry * 0.84 + jitter(),
      r: base * (SIZE[type] ?? 1) * (n === 1 ? 1 : 0.92 + rand() * 0.16),
      rot: UPRIGHT.has(type) ? (rand() - 0.5) * 24 : rand() * 360,
    };
  });
  return heads.sort((a, b) => a.y - b.y);
}

function Heads({ heads, seed }: { heads: Head[]; seed: string }) {
  return (
    <g>
      {heads.map((h, i) => (
        <g key={i} transform={`translate(${f(h.x)} ${f(h.y)}) rotate(${f(h.rot)})`}>
          <g className="bloom" style={{ "--i": i } as CSSProperties}>
            <Bloom type={h.type} r={h.r} c={h.c} seed={`${seed}:${i}`} />
          </g>
        </g>
      ))}
    </g>
  );
}

function PerimeterLeaves({ dome, count, seed, from = 150, to = 390, scale = 1 }: { dome: Dome; count: number; seed: string; from?: number; to?: number; scale?: number }) {
  const rand = seededRandom(seed);
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const deg = from + ((to - from) * (i + 0.5)) / count + (rand() - 0.5) * 10;
        const a = (deg * Math.PI) / 180;
        const x = dome.cx + Math.cos(a) * dome.rx * 0.92;
        const y = dome.cy + Math.sin(a) * dome.ry * 0.92;
        return <Leaf key={i} x={x} y={y} rot={deg + 90} len={(22 + rand() * 10) * scale} w={(8 + rand() * 3) * scale} fill={i % 2 ? LEAF : LEAF_DARK} />;
      })}
    </g>
  );
}

function expand(recipe: ArtRecipe) {
  const heads: [BloomType, string][] = [];
  const spikes: [BloomType, string][] = [];
  const fillers: [BloomType, string][] = [];
  const foliage: [BloomType, string][] = [];
  for (const [type, colour, count] of recipe.b ?? []) {
    for (let i = 0; i < count; i++) {
      if (FOLIAGE.has(type)) foliage.push([type, colour]);
      else if (SPIKES.has(type)) spikes.push([type, colour]);
      else if (type === "gypsophila") fillers.push([type, colour]);
      else heads.push([type, colour]);
    }
  }
  return { heads, spikes, fillers, foliage };
}

function BackFoliage({ items, dome, seed, from = 160, to = 380 }: { items: [BloomType, string][]; dome: Dome; seed: string; from?: number; to?: number }) {
  const rand = seededRandom(seed);
  return (
    <g>
      {items.map(([type, c], i) => {
        const deg = from + ((to - from) * (i + 0.5)) / items.length + (rand() - 0.5) * 14;
        const a = (deg * Math.PI) / 180;
        const x = dome.cx + Math.cos(a) * dome.rx * 0.55;
        const y = dome.cy + Math.sin(a) * dome.ry * 0.55;
        return (
          <g key={i} transform={`translate(${f(x)} ${f(y)}) rotate(${f(deg + 90)})`}>
            <Foliage type={type} len={type === "monstera" ? 46 : 52 + rand() * 14} c={c} />
          </g>
        );
      })}
    </g>
  );
}

function BackSpikes({ items, dome, seed }: { items: [BloomType, string][]; dome: Dome; seed: string }) {
  const rand = seededRandom(seed);
  return (
    <g>
      {items.map(([type, c], i) => {
        const t = items.length === 1 ? 0.5 : i / (items.length - 1);
        const x = dome.cx - dome.rx * 0.7 + t * dome.rx * 1.4 + (rand() - 0.5) * 8;
        const y = dome.cy - dome.ry * 0.1 + Math.abs(t - 0.5) * dome.ry * 0.6;
        const rot = (t - 0.5) * 50 + (rand() - 0.5) * 10;
        return (
          <g key={i} transform={`translate(${f(x)} ${f(y)}) rotate(${f(rot)})`}>
            <Spike h={46 + rand() * 16} c={c} type={type} />
          </g>
        );
      })}
    </g>
  );
}

function Fillers({ items, dome, seed }: { items: [BloomType, string][]; dome: Dome; seed: string }) {
  const rand = seededRandom(seed);
  return (
    <g>
      {items.map(([, c], i) => {
        const a = rand() * Math.PI * 2;
        const t = 0.55 + rand() * 0.45;
        return (
          <g key={i} transform={`translate(${f(dome.cx + Math.cos(a) * dome.rx * t)} ${f(dome.cy + Math.sin(a) * dome.ry * t)})`}>
            <Gypsophila seed={`${seed}:${i}`} c={c} />
          </g>
        );
      })}
    </g>
  );
}

function Stems({ heads, to }: { heads: Head[]; to: (h: Head) => [number, number] }) {
  return (
    <g>
      {heads.map((h, i) => {
        const [x, y] = to(h);
        return <path key={i} d={`M${f(h.x)},${f(h.y)} L${f(x)},${f(y)}`} stroke={i % 2 ? STEM : shade(STEM, -0.15)} strokeWidth={2.2} />;
      })}
    </g>
  );
}

function Bow({ x, y, c }: { x: number; y: number; c: string }) {
  const d = shade(c, -0.25);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0,0 L-9,24 L-4,22 Z" fill={d} />
      <path d="M0,0 L9,24 L4,22 Z" fill={d} />
      <path d="M0,0 C-16,-14 -26,-4 -16,6 C-10,10 -4,4 0,0Z" fill={c} stroke={d} strokeWidth={0.8} />
      <path d="M0,0 C16,-14 26,-4 16,6 C10,10 4,4 0,0Z" fill={c} stroke={d} strokeWidth={0.8} />
      <circle r={4} fill={d} />
    </g>
  );
}

function Goodie({ kind, c, x }: { kind: GoodieKind; c: string; x: number }) {
  switch (kind) {
    case "bottle":
      return (
        <g>
          <rect x={x - 4} y={54} width={8} height={26} rx={2} fill={shade(c, -0.2)} />
          <rect x={x - 4.5} y={52} width={9} height={10} rx={2} fill="#C9A44C" />
          <path d={`M${x - 11},${96} Q${x - 11},${80} ${x - 4},${78} L${x + 4},${78} Q${x + 11},${80} ${x + 11},${96} L${x + 11},${130} L${x - 11},${130}Z`} fill={c} />
          <rect x={x - 9} y={98} width={18} height={16} rx={1.5} fill="#F4EBD9" />
          <path d={`M${x - 5},${104} h10 M${x - 4},${108} h8`} stroke={shade(c, -0.1)} strokeWidth={1} />
        </g>
      );
    case "jar":
      return (
        <g>
          <rect x={x - 13} y={92} width={26} height={38} rx={5} fill={c} />
          <rect x={x - 14} y={86} width={28} height={8} rx={2} fill="#C9A44C" />
          <rect x={x - 9} y={102} width={18} height={12} rx={1.5} fill="#F4EBD9" />
        </g>
      );
    case "tin":
      return (
        <g>
          <rect x={x - 14} y={84} width={28} height={46} rx={3} fill={c} />
          <rect x={x - 14} y={84} width={28} height={6} fill={shade(c, -0.2)} />
          <rect x={x - 14} y={112} width={28} height={4} fill="#E9C46A" />
          <path d={`M${x - 4},${102} q4,-8 8,0 q-4,6 -8,0`} fill="#E9C46A" />
        </g>
      );
    case "box":
      return (
        <g>
          <rect x={x - 18} y={96} width={36} height={34} rx={2} fill={c} />
          <rect x={x - 2.5} y={96} width={5} height={34} fill="#E9C46A" />
          <rect x={x - 18} y={108} width={36} height={5} fill="#E9C46A" />
        </g>
      );
    case "bag":
      return (
        <g>
          <path d={`M${x - 8},${80} l3,-16 l3,14 l3,-12 l3,12 l3,-14`} stroke="#7A2E22" strokeWidth={4} strokeLinecap="round" fill="none" />
          <path d={`M${x - 15},${80} l4,-4 l4,4 l4,-4 l4,4 l4,-4 l4,4 l4,-4 L${x + 15},${130} L${x - 15},${130}Z`} fill={c} />
          <rect x={x - 9} y={98} width={18} height={12} rx={1} fill="#F4EBD9" />
        </g>
      );
  }
}

function Arrangement({ recipe, seed }: { recipe: ArtRecipe; seed: string }) {
  const rand = seededRandom(seed);
  const { heads: headList, spikes, fillers, foliage } = expand(recipe);
  const ribbon = recipe.rb ?? shade(headList[0]?.[1] ?? "#D6336C", -0.1);

  if (recipe.c === "single") {
    const [type, c] = headList[0] ?? ["rose", "#C8102E"];
    const r = type === "protea" ? 40 : 34;
    return (
      <g>
        <path d="M100,92 C96,130 106,160 100,198" stroke={STEM} strokeWidth={4} fill="none" />
        <Leaf x={99} y={136} rot={-52} len={34} w={11} fill={LEAF} />
        <Leaf x={101} y={158} rot={50} len={32} w={10} fill={LEAF_DARK} />
        <Leaf x={100} y={112} rot={-24} len={26} w={9} fill={LEAF_DARK} />
        <g transform="translate(100 70)">
          <g className="bloom" style={{ "--i": 0 } as CSSProperties}>
            <Bloom type={type} r={r} c={c} seed={`${seed}:p1`} />
          </g>
        </g>
        {recipe.w && (
          <g>
            <path d="M100,200 L70,146 Q100,156 130,146 Z" fill={recipe.w} stroke={shade(recipe.w, -0.25)} strokeWidth={1} />
            <path d="M100,200 L86,150" stroke={shade(recipe.w, -0.18)} strokeWidth={0.8} />
          </g>
        )}
      </g>
    );
  }

  if (recipe.c === "wreath") {
    const cx = 100;
    const cy = 98;
    const R = 58;
    const n = headList.length;
    const r = Math.min(17, ((2 * Math.PI * R) / Math.max(n, 1)) * 0.5);
    const heads: Head[] = headList.map(([type, c], i) => {
      const a = (i / n) * Math.PI * 2 + rand() * 0.2;
      const rr = R + (rand() - 0.5) * 8;
      return { type, c, x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr, r: r * (SIZE[type] ?? 1), rot: rand() * 360 };
    });
    return (
      <g>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={LEAF_DARK} strokeWidth={26} opacity={0.9} />
        {Array.from({ length: 40 }, (_, i) => {
          const deg = i * 9;
          const a = (deg * Math.PI) / 180;
          const off = i % 2 ? 10 : -10;
          return <Leaf key={i} x={cx + Math.cos(a) * (R + off)} y={cy + Math.sin(a) * (R + off)} rot={deg + (i % 2 ? 160 : 20)} len={20} w={7} fill={i % 3 ? LEAF : "#8FA89B"} />;
        })}
        <Heads heads={heads.sort((a, b) => a.y - b.y)} seed={`${seed}:p2`} />
        <Bow x={100} y={162} c={recipe.rb ?? "#F5F2EA"} />
      </g>
    );
  }

  if (recipe.c === "pot")
    return (
      <g transform="translate(-20 -38) scale(1.2)">
        <PotPlant recipe={recipe} seed={`${seed}:p3`} headList={headList} />
      </g>
    );

  const dome = DOMES[recipe.c] ?? DOMES.wrap;
  const heads = layoutHeads(headList, dome, rand);
  const leafCount = 8 + Math.floor(headList.length / 3);

  const layers = {
    foliage: <BackFoliage items={foliage} dome={dome} seed={`${seed}:p4`} />,
    spikes: <BackSpikes items={spikes} dome={dome} seed={`${seed}:p5`} />,
    fillers: <Fillers items={fillers} dome={dome} seed={`${seed}:p6`} />,
    heads: <Heads heads={heads} seed={`${seed}:p7`} />,
  };

  switch (recipe.c) {
    case "wrap": {
      const w = recipe.w ?? "#D9B98C";
      return (
        <g>
          <path d="M100,172 L22,74 Q30,50 64,48 Z" fill={shade(w, -0.12)} />
          <path d="M100,172 L178,74 Q170,50 136,48 Z" fill={shade(w, -0.06)} />
          <PerimeterLeaves dome={dome} count={leafCount} seed={`${seed}:p8`} />
          {layers.foliage}
          {layers.spikes}
          <Stems heads={heads} to={(h) => [100 + (h.x - 100) * 0.12, 150]} />
          {layers.fillers}
          {layers.heads}
          <path d="M100,196 L44,112 Q72,128 100,123 Q128,128 156,112 Z" fill={w} stroke={shade(w, -0.25)} strokeWidth={1.2} />
          <path d="M100,196 L58,128 Q86,138 114,128 Z" fill={shade(w, 0.1)} stroke={shade(w, -0.18)} strokeWidth={0.8} />
          <path d="M100,196 L128,122" stroke={shade(w, -0.2)} strokeWidth={0.8} />
          <path d="M97,193 L95,200 M100,194 L100,200 M103,193 L105,200" stroke={STEM} strokeWidth={2} />
          <Bow x={100} y={158} c={ribbon} />
        </g>
      );
    }
    case "vase": {
      const w = recipe.w ?? "#CFE3E8";
      return (
        <g>
          <PerimeterLeaves dome={dome} count={leafCount} seed={`${seed}:p9`} />
          {layers.foliage}
          {layers.spikes}
          <Stems heads={heads} to={(h) => [100 + (h.x - 100) * 0.3, 186]} />
          <path d="M70,124 C63,150 72,176 78,190 L122,190 C128,176 137,150 130,124 Z" fill={w} opacity={0.5} stroke={shade(w, -0.35)} strokeWidth={1.4} />
          <path d="M67.5,150 C69,170 74,182 78,190 L122,190 C126,182 131,170 132.5,150 Z" fill={w} opacity={0.45} />
          <ellipse cx={100} cy={124} rx={30} ry={5} fill="none" stroke={shade(w, -0.35)} strokeWidth={1.2} />
          <path d="M79,134 C75,150 78,168 83,182" stroke="#FFFFFF" strokeWidth={3} opacity={0.6} fill="none" strokeLinecap="round" />
          {layers.fillers}
          {layers.heads}
        </g>
      );
    }
    case "jar": {
      const w = recipe.w ?? "#D7E6E3";
      return (
        <g>
          <PerimeterLeaves dome={dome} count={leafCount - 2} seed={`${seed}:p10`} scale={0.8} />
          {layers.foliage}
          {layers.spikes}
          <Stems heads={heads} to={(h) => [100 + (h.x - 100) * 0.3, 184]} />
          <path d="M74,136 L74,182 Q74,190 82,190 L118,190 Q126,190 126,182 L126,136 Z" fill={w} opacity={0.5} stroke={shade(w, -0.35)} strokeWidth={1.2} />
          <rect x={72} y={128} width={56} height={10} rx={3} fill="#C9B48A" />
          <path d="M74,131 H126 M74,135 H126" stroke="#A88F62" strokeWidth={0.8} />
          <path d="M80,144 C78,158 79,170 82,180" stroke="#FFFFFF" strokeWidth={2.5} opacity={0.6} fill="none" strokeLinecap="round" />
          {layers.fillers}
          {layers.heads}
        </g>
      );
    }
    case "box": {
      const w = recipe.w ?? "#1F1F26";
      const band = recipe.rb ?? "#E9C46A";
      return (
        <g>
          <PerimeterLeaves dome={dome} count={10} seed={`${seed}:p11`} from={175} to={365} scale={0.8} />
          <ellipse cx={100} cy={122} rx={62} ry={13} fill={shade(w, -0.3)} />
          {layers.foliage}
          {layers.spikes}
          {layers.fillers}
          {layers.heads}
          <path d="M38,122 L38,180 A62,12 0 0 0 162,180 L162,122 A62,13 0 0 1 38,122 Z" fill={w} stroke={shade(w, -0.3)} strokeWidth={1} />
          <path d="M38,140 A62,12 0 0 0 162,140 L162,149 A62,12 0 0 1 38,149 Z" fill={band} />
          <path d="M48,128 L48,178" stroke={shade(w, 0.2)} strokeWidth={3} opacity={0.35} strokeLinecap="round" />
        </g>
      );
    }
    case "basket": {
      const w = recipe.w ?? "#B98B55";
      const goodies = recipe.g ?? [];
      const slots = [68, 132, 100];
      return (
        <g>
          <path d="M46,124 C46,34 154,34 154,124" stroke={shade(w, -0.18)} strokeWidth={7} fill="none" />
          <path d="M46,124 C46,34 154,34 154,124" stroke={shade(w, 0.15)} strokeWidth={2} strokeDasharray="4 4" fill="none" />
          <g transform="translate(0 -18)">
            {goodies.slice(0, 3).map(([kind, c], i) => (
              <Goodie key={i} kind={kind} c={c} x={slots[i]} />
            ))}
          </g>
          <PerimeterLeaves dome={dome} count={8} seed={`${seed}:p12`} from={180} to={360} scale={0.8} />
          {layers.foliage}
          {layers.spikes}
          {layers.fillers}
          {layers.heads}
          <path d="M36,120 L48,186 Q100,196 152,186 L164,120 Q100,130 36,120Z" fill={w} stroke={shade(w, -0.3)} strokeWidth={1} />
          {[136, 150, 164, 178].map((y) => (
            <path key={y} d={`M${40 + (y - 120) * 0.17},${y} Q100,${y + 9} ${160 - (y - 120) * 0.17},${y}`} stroke={shade(w, -0.22)} strokeWidth={1.2} fill="none" />
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d={`M${48 + i * 11.5},${126} L${52 + i * 10.6},${188}`} stroke={shade(w, -0.12)} strokeWidth={1} />
          ))}
          <path d="M34,118 Q100,130 166,118" stroke={shade(w, -0.25)} strokeWidth={6} strokeLinecap="round" fill="none" />
        </g>
      );
    }
    case "spray":
      return (
        <g>
          <PerimeterLeaves dome={{ ...dome, rx: dome.rx * 1.08, ry: dome.ry * 1.2 }} count={22} seed={`${seed}:p13`} from={0} to={360} />
          {[[-1, 18], [1, 18], [-1, 34], [1, 34]].map(([side, len], i) => (
            <Leaf key={i} x={100 + side * 70} y={104 + (i > 1 ? 8 : -4)} rot={side * (i > 1 ? 105 : 80)} len={len + 20} w={9} fill={i % 2 ? LEAF : "#8FA89B"} />
          ))}
          {layers.foliage}
          {layers.spikes}
          {layers.fillers}
          {layers.heads}
          <ellipse cx={100} cy={128} rx={60} ry={5} fill={LEAF_DARK} opacity={0.35} />
        </g>
      );
    default:
      return <g>{layers.heads}</g>;
  }
}

function bezier(p: number[][], t: number): [number, number] {
  const [a, b, c, d] = p;
  const u = 1 - t;
  return [
    u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
    u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
  ];
}

function PotPlant({ recipe, seed, headList }: { recipe: ArtRecipe; seed: string; headList: [BloomType, string][] }) {
  const rand = seededRandom(seed);
  const w = recipe.w ?? "#E8E4DC";
  const types = new Set(headList.map(([t]) => t));
  const pot = (
    <g>
      <path d="M68,134 L132,134 L124,190 L76,190 Z" fill={w} stroke={shade(w, -0.25)} strokeWidth={1} />
      <rect x={62} y={124} width={76} height={12} rx={3} fill={shade(w, 0.08)} stroke={shade(w, -0.25)} strokeWidth={1} />
      <path d="M74,142 L80,184" stroke={shade(w, 0.4)} strokeWidth={3} opacity={0.5} strokeLinecap="round" />
    </g>
  );
  const soil = <ellipse cx={100} cy={125} rx={34} ry={4} fill="#4A3426" />;

  if (types.has("orchid")) {
    const flowers = headList.filter(([t]) => t === "orchid");
    const arches = [
      [[96, 126], [88, 70], [108, 34], [142, 46]],
      [[104, 126], [112, 84], [84, 50], [56, 62]],
    ];
    const perArch = Math.ceil(flowers.length / 2);
    return (
      <g>
        <Leaf x={86} y={126} rot={-62} len={44} w={13} fill={LEAF_DARK} />
        <Leaf x={114} y={126} rot={64} len={42} w={12} fill={LEAF} />
        {arches.slice(0, flowers.length > 3 ? 2 : 1).map((arch, ai) => (
          <path key={ai} d={`M${arch[0]} C${arch[1]} ${arch[2]} ${arch[3]}`} stroke={STEM} strokeWidth={2.2} fill="none" />
        ))}
        {flowers.map(([, c], i) => {
          const archIndex = flowers.length > 3 ? i % 2 : 0;
          const k = flowers.length > 3 ? Math.floor(i / 2) : i;
          const count = flowers.length > 3 ? perArch : flowers.length;
          const [x, y] = bezier(arches[archIndex], 0.5 + (k / Math.max(count, 1)) * 0.5);
          return (
            <g key={i} transform={`translate(${f(x)} ${f(y)}) rotate(${f((rand() - 0.5) * 30)})`}>
              <g className="bloom" style={{ "--i": i } as CSSProperties}>
                <Bloom type="orchid" r={15 - k * 1.2} c={c} seed={`${seed}:p14`} />
              </g>
            </g>
          );
        })}
        {soil}
        {pot}
      </g>
    );
  }

  if (types.has("succulent")) {
    const spots = [
      [100, 112, 24], [74, 118, 16], [127, 117, 17], [86, 100, 13], [116, 98, 12], [100, 94, 10],
    ];
    const items = headList.slice(0, spots.length);
    const placed = items.map(([type, c], i) => ({ type, c, x: spots[i][0], y: spots[i][1], r: spots[i][2], rot: rand() * 360 }));
    return (
      <g>
        {soil}
        <Heads heads={placed.sort((a, b) => a.y - b.y)} seed={`${seed}:p15`} />
        {pot}
      </g>
    );
  }

  if (types.has("jade")) {
    const c = headList[0][1];
    const branches = [
      [[100, 126], [96, 100], [80, 84], [70, 70]],
      [[100, 126], [104, 96], [122, 82], [134, 66]],
      [[100, 126], [100, 96], [98, 70], [102, 48]],
      [[100, 126], [92, 110], [74, 108], [62, 98]],
      [[100, 126], [110, 112], [128, 108], [140, 100]],
    ];
    return (
      <g>
        {branches.map((b, i) => (
          <g key={i}>
            <path d={`M${b[0]} C${b[1]} ${b[2]} ${b[3]}`} stroke="#8A3B32" strokeWidth={2.4} fill="none" />
            {Array.from({ length: 7 }, (_, k) => {
              const [x, y] = bezier(b, 0.25 + k * 0.12);
              return (
                <g key={k} className="bloom" style={{ "--i": i * 3 + k } as CSSProperties}>
                  <ellipse cx={f(x - 4)} cy={f(y)} rx={4.2} ry={3} fill={k % 2 ? c : shade(c, 0.18)} />
                  <ellipse cx={f(x + 4)} cy={f(y - 1)} rx={4.2} ry={3} fill={k % 2 ? shade(c, -0.12) : c} />
                </g>
              );
            })}
          </g>
        ))}
        {soil}
        {pot}
      </g>
    );
  }

  if (types.has("calla")) {
    const flowers = headList.filter(([t]) => t === "calla");
    const tops = [[86, 56], [116, 48], [102, 72], [70, 74]];
    return (
      <g>
        {[-40, -22, -6, 10, 26, 44].map((rot, i) => (
          <Leaf key={i} x={100} y={126} rot={rot} len={62 + (i % 3) * 8} w={13} fill={i % 2 ? LEAF : LEAF_DARK} />
        ))}
        {flowers.slice(0, tops.length).map(([, c], i) => (
          <g key={i}>
            <path d={`M100,126 Q${tops[i][0]},100 ${tops[i][0]},${tops[i][1] + 14}`} stroke={STEM} strokeWidth={2} fill="none" />
            <g transform={`translate(${tops[i][0]} ${tops[i][1]}) rotate(${(i - 1) * 12})`}>
              <g className="bloom" style={{ "--i": i } as CSSProperties}>
                <Bloom type="calla" r={16} c={c} seed={`${seed}:p16`} />
              </g>
            </g>
          </g>
        ))}
        {soil}
        {pot}
      </g>
    );
  }

  // Generic potted flowers
  const dome = DOMES.pot;
  const heads = layoutHeads(headList, dome, rand);
  return (
    <g>
      <PerimeterLeaves dome={dome} count={9} seed={`${seed}:p17`} />
      <Stems heads={heads} to={(h) => [100 + (h.x - 100) * 0.4, 126]} />
      <Heads heads={heads} seed={`${seed}:p18`} />
      {soil}
      {pot}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Little extras                                                       */
/* ------------------------------------------------------------------ */

function Extra({ kind, colour }: { kind: ExtraKind; colour?: string }) {
  switch (kind) {
    case "chocolates": {
      const c = colour ?? "#6B3A2A";
      return (
        <g className="bloom" style={{ "--i": 0 } as CSSProperties}>
          <rect x={36} y={66} width={128} height={92} rx={8} fill="#C9A44C" />
          <rect x={44} y={74} width={112} height={76} rx={5} fill="#3B2418" />
          {Array.from({ length: 12 }, (_, i) => {
            const x = 58 + (i % 4) * 28;
            const y = 90 + Math.floor(i / 4) * 22;
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={9.5} fill={i % 3 === 0 ? "#F2E6D0" : i % 3 === 1 ? c : "#4A2A1C"} />
                <path d={`M${x - 5},${y - 2} q5,-4 10,0`} stroke="#FFFFFF" strokeWidth={1.2} opacity={0.35} fill="none" />
              </g>
            );
          })}
          <path d="M36,100 L164,124" stroke="#D6336C" strokeWidth={8} opacity={0.9} />
        </g>
      );
    }
    case "teddy": {
      const c = colour ?? "#C08A5B";
      const d = shade(c, -0.25);
      return (
        <g className="bloom" style={{ "--i": 0 } as CSSProperties}>
          <ellipse cx={100} cy={142} rx={40} ry={44} fill={c} />
          <ellipse cx={100} cy={150} rx={24} ry={28} fill={shade(c, 0.3)} />
          <ellipse cx={62} cy={132} rx={12} ry={22} fill={c} transform="rotate(25 62 132)" />
          <ellipse cx={138} cy={132} rx={12} ry={22} fill={c} transform="rotate(-25 138 132)" />
          <circle cx={76} cy={182} r={14} fill={c} />
          <circle cx={124} cy={182} r={14} fill={c} />
          <circle cx={72} cy={52} r={14} fill={c} />
          <circle cx={128} cy={52} r={14} fill={c} />
          <circle cx={72} cy={52} r={7} fill={shade(c, 0.3)} />
          <circle cx={128} cy={52} r={7} fill={shade(c, 0.3)} />
          <circle cx={100} cy={80} r={34} fill={c} />
          <ellipse cx={100} cy={92} rx={15} ry={11} fill={shade(c, 0.35)} />
          <ellipse cx={100} cy={87} rx={5} ry={3.5} fill="#2A1A22" />
          <path d="M100,90 L100,96 M94,98 Q100,102 106,98" stroke="#2A1A22" strokeWidth={1.6} fill="none" />
          <circle cx={87} cy={74} r={3.4} fill="#2A1A22" />
          <circle cx={113} cy={74} r={3.4} fill="#2A1A22" />
          <path d="M100,116 L84,106 L84,126 Z M100,116 L116,106 L116,126 Z" fill="#D6336C" stroke={d} strokeWidth={0.6} />
          <circle cx={100} cy={116} r={4} fill="#B02457" />
        </g>
      );
    }
    case "balloon": {
      const c = colour ?? "#D6336C";
      return (
        <g className="bloom" style={{ "--i": 0 } as CSSProperties}>
          <path d="M100,148 C120,170 92,180 104,198" stroke="#6E6E6E" strokeWidth={1.2} fill="none" />
          <path d="M100,140 C60,112 34,88 40,62 C46,36 82,30 100,56 C118,30 154,36 160,62 C166,88 140,112 100,140Z" fill={c} />
          <path d="M96,140 L104,140 L100,148Z" fill={shade(c, -0.2)} />
          <ellipse cx={66} cy={62} rx={8} ry={14} fill="#FFFFFF" opacity={0.4} transform="rotate(-24 66 62)" />
        </g>
      );
    }
    case "candle": {
      const c = colour ?? "#D9A35B";
      return (
        <g className="bloom" style={{ "--i": 0 } as CSSProperties}>
          <rect x={66} y={88} width={68} height={90} rx={10} fill={c} opacity={0.85} />
          <ellipse cx={100} cy={92} rx={30} ry={6} fill="#F6EBD8" />
          <path d="M100,92 L100,78" stroke="#2A1A22" strokeWidth={1.6} />
          <path d="M100,52 C110,66 108,78 100,80 C92,78 90,66 100,52Z" fill="#F6A33B" />
          <path d="M100,62 C105,70 104,77 100,78 C96,77 95,70 100,62Z" fill="#FBE29A" />
          <rect x={74} y={120} width={52} height={34} rx={2} fill="#F4EBD9" />
          <path d="M84,132 h32 M88,140 h24" stroke="#8A6A4A" strokeWidth={1.2} />
          <path d="M96,126 l4,-6 l4,6" stroke="#4F8058" strokeWidth={1.4} fill="none" />
        </g>
      );
    }
    case "vase": {
      const c = colour ?? "#CFE3E8";
      return (
        <g className="bloom" style={{ "--i": 0 } as CSSProperties}>
          <path d="M74,50 C66,90 60,140 76,184 L124,184 C140,140 134,90 126,50 Z" fill={c} opacity={0.55} stroke={shade(c, -0.35)} strokeWidth={1.5} />
          <ellipse cx={100} cy={50} rx={26} ry={5} fill="none" stroke={shade(c, -0.35)} strokeWidth={1.5} />
          <path d="M66,120 C64,150 68,170 76,184 L124,184 C132,170 136,150 134,120 Z" fill={c} opacity={0.5} />
          <path d="M82,62 C76,100 74,140 82,174" stroke="#FFFFFF" strokeWidth={4} opacity={0.6} fill="none" strokeLinecap="round" />
        </g>
      );
    }
    case "bottle": {
      const c = colour ?? "#5B2A4A";
      return (
        <g className="bloom" style={{ "--i": 0 } as CSSProperties}>
          <rect x={92} y={24} width={16} height={46} rx={4} fill={shade(c, -0.2)} />
          <rect x={90} y={20} width={20} height={22} rx={4} fill="#C9A44C" />
          <path d="M78,112 Q78,76 92,70 L108,70 Q122,76 122,112 L122,182 Q122,188 116,188 L84,188 Q78,188 78,182Z" fill={c} />
          <rect x={82} y={122} width={36} height={38} rx={2} fill="#F4EBD9" />
          <path d="M90,134 h20 M92,142 h16 M94,150 h12" stroke={c} strokeWidth={1.4} />
          <path d="M86,82 C84,100 84,150 86,176" stroke="#FFFFFF" strokeWidth={3} opacity={0.3} fill="none" />
        </g>
      );
    }
    case "macarons": {
      const colours = ["#F5C6CF", "#BFE3C9", "#D9C8F0", "#FBE29A", "#F7B9A8", "#C8E1F5"];
      return (
        <g>
          {colours.map((c, i) => {
            const y = 168 - i * 22;
            const x = 100 + (i % 2 ? 6 : -6);
            return (
              <g key={i} className="bloom" style={{ "--i": i } as CSSProperties}>
                <rect x={x - 32} y={y - 6} width={64} height={12} rx={6} fill={c} />
                <rect x={x - 30} y={y - 1.5} width={60} height={3} fill="#FFF8EE" />
                <rect x={x - 32} y={y - 16} width={64} height={12} rx={6} fill={shade(c, -0.06)} />
              </g>
            );
          })}
        </g>
      );
    }
    case "mug": {
      const c = colour ?? "#FFFFFF";
      return (
        <g className="bloom" style={{ "--i": 0 } as CSSProperties}>
          <path d="M136,96 C164,96 164,150 134,150" stroke={shade(c, -0.2)} strokeWidth={10} fill="none" />
          <rect x={56} y={76} width={84} height={104} rx={10} fill={c} stroke={shade(c, -0.25)} strokeWidth={1.5} />
          <ellipse cx={98} cy={78} rx={42} ry={6} fill="#6B3A2A" />
          <path d="M98,108 C86,100 76,110 80,124 C84,140 96,146 98,148 C100,146 112,140 116,124 C120,110 110,100 98,108Z" fill="#C8102E" />
          <path d="M98,108 C98,100 102,94 108,92" stroke="#4F8058" strokeWidth={3} fill="none" />
          <path d="M84,56 c-6,-8 6,-14 0,-22 M100,58 c-6,-8 6,-14 0,-22 M116,56 c-6,-8 6,-14 0,-22" stroke="#B8C2BC" strokeWidth={2.4} fill="none" strokeLinecap="round" />
        </g>
      );
    }
    case "card":
      return (
        <g className="bloom" style={{ "--i": 0 } as CSSProperties}>
          <path d="M100,46 L40,62 L40,168 L100,152Z" fill="#E9E1D2" />
          <path d="M100,46 L160,62 L160,168 L100,152Z" fill="#FFFDF7" stroke="#D9CFBE" strokeWidth={1} />
          <path d="M114,92 C124,82 136,84 140,96" stroke="#2F5D3E" strokeWidth={1.6} fill="none" />
          <path d="M114,104 h36 M114,114 h30 M114,124 h34" stroke="#8A8A8A" strokeWidth={1.2} strokeLinecap="round" />
          <g transform="translate(70 104) scale(0.5)">
            <Bloom type="protea" r={34} c="#E0457B" seed="card" />
          </g>
        </g>
      );
    case "tea":
      return (
        <g className="bloom" style={{ "--i": 0 } as CSSProperties}>
          <rect x={62} y={60} width={76} height={120} rx={6} fill={colour ?? "#B5482A"} />
          <rect x={62} y={60} width={76} height={16} rx={4} fill={shade(colour ?? "#B5482A", -0.25)} />
          <rect x={70} y={100} width={60} height={50} rx={3} fill="#F4EBD9" />
          <path d="M100,112 C112,116 114,132 100,140 C86,132 88,116 100,112Z" fill="#4F8058" />
          <path d="M100,114 L100,140" stroke="#F4EBD9" strokeWidth={1.2} />
        </g>
      );
  }
}
