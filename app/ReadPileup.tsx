/**
 * The Computational Biology door's figure: sequencing reads settling onto a
 * reference, the coverage track filling above them, and one heterozygous
 * C › T variant lighting up in half the reads that cross it. Drawn, not data:
 * the reads come from a fixed seed so server and browser render the same
 * picture. Inline SVG with CSS animation only (nalvi.css, .nalvi-pileup);
 * with reduced motion the settled picture shows.
 */

const COLS = 40;
const ROWS = 11;
const X0 = 10;
const W = 9.5; // one base
const REF_Y = 72;
const READ_Y = 88;
const ROW_H = 11.5;
const COV_TOP = 26;
const COV_BASE = 62;
const VAR_COL = 24;
const VAR_ALT = 'T';

const EYEBROW_L = 'READS → REFERENCE';
const EYEBROW_R = 'COVERAGE';
const TAG = 'C › T';
const LABEL =
  'Sequencing reads aligning to a reference sequence, with a coverage track above them and one C to T variant carried by half the reads that cross it.';

type Base = 'A' | 'C' | 'G' | 'T';

// A small fixed-seed generator: the same figure on every render.
function lcg(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const rand = lcg(7);
const BASES: readonly Base[] = ['A', 'C', 'G', 'T'];
const REF: Base[] = Array.from(
  { length: COLS },
  () => BASES[Math.floor(rand() * 4)] as Base,
);
REF[VAR_COL] = 'C';

type Read = {
  row: number;
  start: number;
  end: number;
  alt: boolean;
  rev: boolean;
  err: { col: number; base: Base } | null;
};
const READS: Read[] = [];
let crossing = 0;
for (let row = 0; row < ROWS; row++) {
  let c = Math.floor(rand() * 6) - 3;
  while (c < COLS - 4) {
    const len = 11 + Math.floor(rand() * 10);
    const start = Math.max(0, c);
    const end = Math.min(COLS, c + len);
    if (end - start >= 5) {
      const crosses = start <= VAR_COL && VAR_COL < end;
      const ec = start + 2 + Math.floor(rand() * (end - start - 4));
      const err =
        rand() < 0.22 && ec !== VAR_COL
          ? { col: ec, base: BASES[Math.floor(rand() * 4)] as Base }
          : null;
      READS.push({
        row,
        start,
        end,
        alt: crosses && crossing++ % 2 === 0,
        rev: rand() < 0.5,
        err: err && err.base !== REF[err.col] ? err : null,
      });
    }
    c += len + 1 + Math.floor(rand() * 3);
  }
}

const COVERAGE = Array.from(
  { length: COLS },
  (_, col) => READS.filter((r) => r.start <= col && col < r.end).length,
);
const MAX_COV = Math.max(...COVERAGE);

export function ReadPileup() {
  const varX = X0 + VAR_COL * W;
  return (
    <svg
      className="nalvi-pileup"
      viewBox="0 0 400 225"
      role="img"
      aria-label={LABEL}
    >
      <rect className="pu-bg" x="0" y="0" width="400" height="225" rx="4" />
      <text className="pu-eyebrow" x={X0} y="16">
        {EYEBROW_L}
      </text>
      <text className="pu-eyebrow pu-eyebrow-r" x={400 - X0} y="16">
        {EYEBROW_R}
      </text>

      {/* the variant's column, behind everything */}
      <rect
        className="pu-varcol"
        x={varX - 1}
        y={COV_TOP - 4}
        width={W + 2}
        height={225 - COV_TOP}
        rx="2"
      />

      <g className="pu-cov">
        {COVERAGE.map((n, col) => {
          const h = ((COV_BASE - COV_TOP) * n) / MAX_COV;
          return (
            <rect
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed columns
              key={col}
              className={
                col === VAR_COL ? 'pu-covbar pu-covbar-var' : 'pu-covbar'
              }
              x={X0 + col * W + 0.75}
              y={COV_BASE - h}
              width={W - 1.5}
              height={h}
            />
          );
        })}
      </g>

      <g className="pu-ref">
        {REF.map((b, col) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed columns
          <g key={col}>
            <rect
              className={`pu-base pu-${b}`}
              x={X0 + col * W + 0.5}
              y={REF_Y - 8}
              width={W - 1}
              height={11}
              rx="1"
            />
            <text className="pu-letter" x={X0 + col * W + W / 2} y={REF_Y}>
              {b}
            </text>
          </g>
        ))}
      </g>

      <g>
        {READS.map((r, i) => {
          const y = READ_Y + r.row * ROW_H;
          return (
            <g
              key={`${r.row}-${r.start}`}
              className="pu-read"
              style={{ animationDelay: `${(i % 17) * 0.09 + r.row * 0.05}s` }}
            >
              <rect
                className={r.rev ? 'pu-readbar pu-rev' : 'pu-readbar'}
                x={X0 + r.start * W + 0.5}
                y={y}
                width={(r.end - r.start) * W - 1}
                height={7}
                rx="3.5"
              />
              {r.err && (
                <rect
                  className={`pu-err pu-${r.err.base}`}
                  x={X0 + r.err.col * W + 0.5}
                  y={y}
                  width={W - 1}
                  height={7}
                  rx="1"
                />
              )}
              {r.alt && (
                <rect
                  className={`pu-snv pu-${VAR_ALT}`}
                  x={varX + 0.5}
                  y={y}
                  width={W - 1}
                  height={7}
                  rx="1"
                />
              )}
            </g>
          );
        })}
      </g>

      <g
        className="pu-tag"
        transform={`translate(${varX + W / 2} ${COV_TOP - 6})`}
      >
        <text className="pu-tagtext" x="0" y="0">
          {TAG}
        </text>
      </g>
    </svg>
  );
}
