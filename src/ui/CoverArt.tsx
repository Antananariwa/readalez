import { memo, type ReactNode } from "react";
import {
  PALETTES,
  random,
  type Cover,
  type PatternName,
} from "../core/cover.ts";

/** What a pattern draws with: the cover's colours and its random numbers. */
interface Brush {
  ground: string;
  ink: string;
  a: string;
  b: string;
  c: string;
  /** A number from `min` up to `max`, the same on every draw of a cover. */
  between: (min: number, max: number) => number;
  /** One of the three accents. */
  accent: () => string;
}

/**
 * The pattern of a generated cover, on a sheet 200 wide and 300 high. Each
 * pattern leaves the part plain where `PATTERNS` in `src/core/cover.ts`
 * puts the title.
 */
const CoverArt = memo(function CoverArt({
  cover,
}: {
  cover: Pick<Cover, "palette" | "pattern" | "seed">;
}) {
  const { ground, ink, accents } = PALETTES[cover.palette];
  const [a, b, c] = accents;
  const next = random(cover.seed);
  const between = (min: number, max: number) => min + next() * (max - min);
  const accent = () => accents[Math.floor(next() * 3)]!;
  return (
    <svg
      className="cover-art"
      viewBox="0 0 200 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="200" height="300" fill={ground} />
      {DRAW[cover.pattern]({ ground, ink, a, b, c, between, accent })}
    </svg>
  );
});

export default CoverArt;

/** `count` things, drawn by index. */
function each(count: number, draw: (index: number) => ReactNode): ReactNode[] {
  return Array.from({ length: count }, (_, index) => draw(index));
}

const points = (...list: number[]) => list.map((n) => n.toFixed(1)).join(" ");

/** The point at `angle` (0 is up, clockwise, in turns) and `radius`. */
function around(x: number, y: number, radius: number, angle: number) {
  const radians = angle * 2 * Math.PI;
  return [
    x + radius * Math.sin(radians),
    y - radius * Math.cos(radians),
  ] as const;
}

const DRAW: Record<PatternName, (brush: Brush) => ReactNode> = {
  /** A full moon with bars of cloud across it. */
  moon({ ground, a, b, between }) {
    const x = between(78, 104);
    return (
      <>
        <circle cx={x} cy="88" r="76" fill={b} opacity="0.45" />
        <circle cx={x} cy="88" r="56" fill={a} />
        {each(4, (i) => (
          <rect
            key={i}
            x={between(-30, 60)}
            y={84 + i * 15}
            width={between(80, 150)}
            height={8 - i}
            rx="4"
            fill={ground}
          />
        ))}
      </>
    );
  },

  /** Two rows of long teeth from the top edge. */
  fangs({ a, b, between }) {
    return (
      <>
        {each(6, (i) => (
          <polygon
            key={`b${i}`}
            points={points(
              i * 40 - 20,
              0,
              i * 40 + 20,
              0,
              i * 40,
              between(95, 158),
            )}
            fill={b}
          />
        ))}
        {each(5, (i) => (
          <polygon
            key={`a${i}`}
            points={points(
              i * 40,
              0,
              i * 40 + 40,
              0,
              i * 40 + 20,
              between(55, 128),
            )}
            fill={a}
          />
        ))}
      </>
    );
  },

  /** An eye with lashes of light. */
  eye({ ground, ink, a, b }) {
    return (
      <>
        {each(19, (i) => {
          const angle = (i - 9) / 40;
          const [x1, y1] = around(100, 128, 88, angle);
          const [x2, y2] = around(100, 128, i % 2 ? 102 : 114, angle);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={a}
              strokeWidth="3"
              strokeLinecap="round"
            />
          );
        })}
        <path d="M14 104 Q100 24 186 104 Q100 184 14 104Z" fill={ink} />
        <circle cx="100" cy="104" r="37" fill={a} />
        <circle cx="100" cy="104" r="28" fill={b} />
        <circle cx="100" cy="104" r="15" fill={ground} />
        <circle cx="109" cy="94" r="5" fill={ink} />
      </>
    );
  },

  /** A keyhole in a lit disc. */
  keyhole({ ground, a, b, c }) {
    return (
      <>
        <circle cx="100" cy="86" r="70" fill={b} />
        <circle cx="100" cy="86" r="55" fill={a} />
        <circle
          cx="100"
          cy="86"
          r="55"
          fill="none"
          stroke={c}
          strokeWidth="3"
        />
        <circle cx="100" cy="72" r="16" fill={ground} />
        <polygon points="93,78 107,78 116,122 84,122" fill={ground} />
      </>
    );
  },

  /** A sun with planets on tilted orbits. */
  orbits({ ink, a, b, c, between }) {
    const tilt = between(-32, -14);
    const rings = [34, 56, 80, 106];
    return (
      <g transform={`translate(98 84) rotate(${tilt.toFixed(1)})`}>
        <circle r="17" fill={a} />
        {rings.map((r) => (
          <ellipse
            key={r}
            rx={r}
            ry={r * 0.42}
            fill="none"
            stroke={ink}
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />
        ))}
        {rings.map((r, i) => {
          const angle = between(0, 2 * Math.PI);
          return (
            <circle
              key={r}
              cx={r * Math.cos(angle)}
              cy={r * 0.42 * Math.sin(angle)}
              r={[4, 7, 5.5, 10][i]}
              fill={[c, b, ink, c][i]}
            />
          );
        })}
      </g>
    );
  },

  /** A compass rose. */
  compass({ ground, ink, a, b, c, between }) {
    const turn = between(-0.03, 0.03);
    const point = (angle: number, length: number, waist: number) => {
      const tip = around(100, 88, length, angle);
      const left = around(100, 88, waist, angle - 1 / 16);
      const right = around(100, 88, waist, angle + 1 / 16);
      return { tip, left, right };
    };
    return (
      <>
        <circle cx="100" cy="88" r="66" fill={b} />
        <circle
          cx="100"
          cy="88"
          r="56"
          fill="none"
          stroke={ground}
          strokeWidth="2"
        />
        {[1, 0].flatMap((main) =>
          each(4, (i) => {
            const { tip, left, right } = point(
              turn + i / 4 + main / 8,
              main ? 50 : 74,
              main ? 16 : 19,
            );
            return (
              <g key={`${main}${i}`}>
                <polygon
                  points={points(100, 88, ...left, ...tip)}
                  fill={main ? c : ink}
                />
                <polygon points={points(100, 88, ...tip, ...right)} fill={a} />
              </g>
            );
          }),
        )}
      </>
    );
  },

  /** A sun going down behind a plain drawn in perspective. */
  horizon({ ground, ink, a, b }) {
    return (
      <>
        <circle cx="100" cy="222" r="50" fill={a} />
        {each(4, (i) => (
          <rect
            key={i}
            x="40"
            y={196 + i * 9}
            width="120"
            height={1.5 + i}
            fill={ground}
          />
        ))}
        <rect y="232" width="200" height="68" fill={b} />
        {each(15, (i) => (
          <line
            key={i}
            x1={100 + (i - 7) * 14}
            y1="232"
            x2={100 + (i - 7) * 52}
            y2="300"
            stroke={a}
            strokeWidth="1.5"
          />
        ))}
        {[232, 238, 248, 263, 284].map((y) => (
          <line
            key={y}
            x1="0"
            x2="200"
            y1={y}
            y2={y}
            stroke={y === 232 ? ink : a}
            strokeWidth="1.5"
          />
        ))}
      </>
    );
  },

  /** Rays from a half sun on the bottom edge. */
  rays({ ground, ink, a, b, c, between }) {
    const count = 2 * Math.round(between(8, 11)) + 1;
    return (
      <>
        {each(count, (i) => {
          const from = -0.25 + (0.5 * i) / count;
          const to = -0.25 + (0.5 * (i + 1)) / count;
          return (
            <polygon
              key={i}
              points={points(
                100,
                300,
                ...around(100, 300, 136, from),
                ...around(100, 300, 136, to),
              )}
              fill={i % 2 ? ground : a}
            />
          );
        })}
        <circle cx="100" cy="300" r="78" fill={b} />
        <circle cx="100" cy="300" r="58" fill={c} />
        <circle cx="100" cy="300" r="36" fill={ink} />
      </>
    );
  },

  /** Rolling hills under a sun. */
  hills({ a, b, c, between }) {
    const x = between(48, 150);
    return (
      <>
        <circle cx={x} cy="188" r="24" fill={c} />
        <path
          d="M0 226 C40 178 92 186 128 214 S182 226 200 204 V300 H0Z"
          fill={b}
        />
        <path
          d="M0 246 C52 262 88 212 140 222 S186 246 200 240 V300 H0Z"
          fill={a}
        />
        <path
          d="M0 282 C42 236 100 254 132 272 S180 282 200 270 V300 H0Z"
          fill={c}
          opacity="0.9"
        />
      </>
    );
  },

  /** Three stems with paired leaves. */
  leaves({ a, b, c, between }) {
    const stem = (x: number, top: number, leaf: string) => (
      <g key={x}>
        <line x1={x} y1={top} x2={x} y2="300" stroke={leaf} strokeWidth="3" />
        <path d={`M${x} ${top + 8} q-9 -14 0 -30 q9 16 0 30Z`} fill={leaf} />
        {each(5, (i) => {
          const y = top + 28 + i * 25;
          return (
            <path
              key={i}
              d={`M${x} ${y} q8 -24 34 -26 q-2 24 -34 26Z M${x} ${y} q-8 -24 -34 -26 q2 24 34 26Z`}
              fill={leaf}
            />
          );
        })}
      </g>
    );
    return (
      <>
        {stem(32, between(196, 224), b)}
        {stem(168, between(196, 224), c)}
        {stem(100, between(182, 196), a)}
      </>
    );
  },

  /** A quilt of squares, discs and quarter discs. */
  blocks({ ground, a, b, c, between, accent }) {
    return each(15, (i) => {
      const x = (i % 5) * 40 + 20;
      const y = 200 + Math.floor(i / 5) * 40;
      const back = [a, b, c, ground][Math.floor(between(0, 4))]!;
      let front = accent();
      if (front === back) front = back === ground ? a : ground;
      const turn = 90 * Math.floor(between(0, 4));
      const shapes = [
        <circle key="disc" r="13" fill={front} />,
        <path
          key="quarter"
          d="M-20 -20 H20 A40 40 0 0 1 -20 20Z"
          fill={front}
        />,
        <path
          key="halves"
          d="M-20 -20 A20 20 0 0 1 -20 20Z M0 -20 A20 20 0 0 1 0 20Z"
          fill={front}
        />,
        <path key="corner" d="M-20 -20 H20 L-20 20Z" fill={front} />,
      ];
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <rect
            x="-20"
            y="-20"
            width="40"
            height="40"
            fill={back}
            shapeRendering="crispEdges"
          />
          {shapes[Math.floor(between(0, 4))]}
        </g>
      );
    });
  },

  /** Rows of waves, drawn as overlapping discs. */
  waves({ ground, a, b, c, between }) {
    const radius = between(26, 34);
    const rows = Math.ceil(150 / (radius / 2)) + 1;
    return each(rows, (row) =>
      each(Math.ceil(200 / (2 * radius)) + 2, (column) => {
        const x = column * 2 * radius - (row % 2 ? radius : 0);
        const y = 158 + radius + (row * radius) / 2;
        return (
          <g key={`${row}-${column}`}>
            <circle cx={x} cy={y} r={radius} fill={row % 3 === 2 ? c : a} />
            <circle cx={x} cy={y} r={radius * 0.78} fill={ground} />
            <circle cx={x} cy={y} r={radius * 0.58} fill={b} />
            <circle cx={x} cy={y} r={radius * 0.34} fill={ground} />
          </g>
        );
      }),
    );
  },

  /** Three ranges of mountains and a low sun. */
  peaks({ ink, a, b, c, between }) {
    const x = between(40, 160);
    const top = between(70, 130);
    return (
      <>
        <circle cx={x} cy="184" r="20" fill={c} />
        <polygon points="-20,300 44,192 84,246 138,176 226,300" fill={b} />
        <polygon points="138,176 121,198 134,194 142,204 150,193" fill={ink} />
        <polygon
          points={points(
            -40,
            300,
            top - 40,
            226,
            top + 10,
            262,
            178,
            214,
            250,
            300,
          )}
          fill={a}
        />
        <polygon points="-10,300 60,266 104,286 160,258 220,300" fill={c} />
      </>
    );
  },

  /** Arches nested in one another. */
  arches({ ground, a, b, c, between }) {
    const x = between(84, 116);
    const colours = [b, ground, a, ground, c, ground, b];
    return colours.map((colour, i) => {
      const half = 82 - i * 11.5;
      return (
        <path
          key={i}
          d={`M${x - half} 300 V${160 + half + i * 5.5} a${half} ${half} 0 0 1 ${2 * half} 0 V300Z`}
          fill={colour}
        />
      );
    });
  },

  /** A flight of steps up to a disc. */
  steps({ ink, a, b, c }) {
    return (
      <>
        <circle cx="152" cy="182" r="21" fill={c} />
        {each(5, (i) => (
          <g key={i}>
            <rect
              x={i * 40}
              y={284 - i * 20}
              width="40.5"
              height="100"
              fill={i % 2 ? a : b}
            />
            <rect
              x={i * 40}
              y={284 - i * 20}
              width="40.5"
              height="4"
              fill={ink}
            />
          </g>
        ))}
      </>
    );
  },

  /** Rings spreading over still water. */
  ripple({ a, b, c, between }) {
    const x = between(60, 140);
    return (
      <>
        {each(8, (i) => (
          <circle
            key={i}
            cx={x}
            cy="284"
            r={122 - i * 15}
            fill="none"
            stroke={i % 3 === 1 ? b : a}
            strokeWidth={2 + i * 0.7}
          />
        ))}
        <circle cx={x} cy="284" r="10" fill={c} />
      </>
    );
  },

  /** A lattice of leaves, all over. */
  petals({ a, b, c, between }) {
    return each(54, (i) => {
      const column = i % 6;
      const row = Math.floor(i / 6);
      const x = column * 40 - 20;
      const y = row * 40 - 30;
      const colour = between(0, 1) < 0.18 ? c : (row + column) % 2 ? a : b;
      const lean = (row + column) % 2;
      return (
        <path
          key={i}
          d={
            lean
              ? `M${x} ${y} Q${x + 40} ${y} ${x + 40} ${y + 40} Q${x} ${y + 40} ${x} ${y}Z`
              : `M${x + 40} ${y} Q${x + 40} ${y + 40} ${x} ${y + 40} Q${x} ${y} ${x + 40} ${y}Z`
          }
          fill={colour}
        />
      );
    });
  },

  /** Rows of fans, all over. */
  deco({ ground, a, b, c }) {
    return each(18, (row) =>
      each(4, (column) => {
        const x = column * 66.7 - (row % 2 ? 33.3 : 0);
        const y = row * 18 + 6;
        return (
          <g key={`${row}-${column}`}>
            <circle cx={x} cy={y} r="33.3" fill={ground} />
            {[31, 23, 15].map((r) => (
              <circle
                key={r}
                cx={x}
                cy={y}
                r={r}
                fill="none"
                stroke={r === 23 ? b : a}
                strokeWidth="3"
              />
            ))}
            <circle cx={x} cy={y} r="7" fill={c} />
          </g>
        );
      }),
    );
  },

  /** Upright stripes, all over. */
  stripes({ a, b, c, between }) {
    const wide = between(16, 24);
    return each(Math.ceil(200 / (wide * 2)) + 1, (i) => (
      <g key={i}>
        <rect x={i * wide * 2} width={wide} height="300" fill={i % 2 ? b : a} />
        <rect
          x={i * wide * 2 + wide * 1.4}
          width={wide * 0.2}
          height="300"
          fill={c}
        />
      </g>
    ));
  },
};
