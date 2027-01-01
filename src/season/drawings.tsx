import type { ReactNode } from "react";

/**
 * The small things that belong to each special day, drawn by hand. Everything
 * stands on y = 0 and is centred on x = 0, except what hangs: that starts at
 * y = 0 and goes down. The outlines and a few fills follow the day's colours.
 * Everything else has the colour it has in life: gold, rose, pine, dates.
 */
const INK = "rgb(var(--ink))";
const SURFACE = "rgb(var(--surface))";
const MID = "rgb(var(--mid))";
const ACCENT = "rgb(var(--accent))";
const GOLD = "#F5C86B";
const ROSE = "#EE8C93";
const LEAF = "#7DBB97";
const DATE = "#A15F3E";
const WOOD = "#C79A6B";
const CLAY = "#DE9A6C";

const thin = { strokeWidth: 1.1 } as const;

function Steam({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g className="steam" {...thin}>
      <path d={`M${x - 4} ${y}q-3 -4 0 -7t0 -7M${x + 4} ${y}q-3 -4 0 -7t0 -7`} />
    </g>
  );
}

/** A thin string from the top, so things can hang at different heights. */
function Hanging({ drop, children }: { drop: number; children: ReactNode }) {
  return (
    <g className="sway">
      <path d={`M0 0V${drop}`} {...thin} />
      <g transform={`translate(0 ${drop})`}>{children}</g>
    </g>
  );
}

// ---- Ramadan ----------------------------------------------------------------

export function HangingMoon({ drop = 8, young = false }: { drop?: number; young?: boolean }) {
  return (
    <Hanging drop={drop}>
      <path
        d={young ? "M0.1 1.0A12 12 0 1 0 9.3 20.5A10.9 10.9 0 1 1 0.1 1.0Z" : "M6 1A12 12 0 1 0 11 20A10 10 0 1 1 6 1Z"}
        fill={GOLD}
      />
    </Hanging>
  );
}

export function HangingLantern({ drop = 6 }: { drop?: number }) {
  return (
    <Hanging drop={drop}>
      <circle cy={2.5} r={2.5} />
      <path d="M-7 13Q-6 6 0 5Q6 6 7 13Z" fill={MID} />
      <path d="M-7 13H7L11 25L8 37H-8L-11 25Z" fill={GOLD} className="glow" />
      <path d="M-7 13H7L11 25L8 37H-8L-11 25ZM-3 13L-4 25L-3 37M3 13L4 25L3 37M-11 25H11" {...thin} />
      <path d="M-9 37H9L7 41H-7Z" fill={MID} />
    </Hanging>
  );
}

export function DomedMosque() {
  return (
    <g fill={SURFACE}>
      <path d="M-30 0V-36H-25V0ZM25 0V-36H30V0Z" />
      <path d="M-31 -36L-27.5 -45L-24 -36ZM24 -36L27.5 -45L31 -36ZM-31.5 -27H-23.5M23.5 -27H31.5" />
      <path d="M-21 0V-17H21V0Z" />
      <path d="M-13 -17Q-15 -28 0 -36Q15 -28 13 -17Z" fill={MID} />
      <path d="M0 -36V-41" />
      <path d="M1.5 -46.5A3 3 0 1 0 1.5 -41.5A2.4 2.4 0 1 1 1.5 -46.5Z" fill={GOLD} {...thin} />
      <path d="M-5 0V-8Q-5 -11 0 -13Q5 -11 5 -8V0Z" fill={MID} />
      <path d="M-15.500 0V-6Q-15.500 -9 -13 -10Q-10.500 -9 -10.500 -6V0M10.500 0V-6Q10.500 -9 13 -10Q15.500 -9 15.500 -6V0" {...thin} />
    </g>
  );
}

/** A prayer cap with its stitched band. */
export function PrayerCap() {
  return (
    <g>
      <path d="M-16 -2V-11Q-15 -18 0 -18.500Q15 -18 16 -11V-2Q0 2.500 -16 -2Z" fill={SURFACE} />
      <path d="M-16 -9.500Q0 -5 16 -9.500" {...thin} />
      <path d="M-13 -3.500l2.600 -3 2.600 3.800 2.600 -3.300 2.600 3.600 2.600 -3.300 2.600 3.300 2.600 -3.600 2.600 3.300 2.600 -3.800 2.600 3" {...thin} />
      <path d="M-7 -17.500Q-8 -12 -7.500 -8M0 -18.500V-7.500M7 -17.500Q8 -12 7.500 -8" {...thin} opacity={0.5} />
    </g>
  );
}

/** Prayer beads, lying in a loose loop. */
export function Tasbih() {
  const beads = Array.from({ length: 24 }, (_, index) => {
    const angle = (index / 24) * Math.PI * 2;
    return [Math.cos(angle) * 18, -6.5 + Math.sin(angle) * 4.6] as const;
  });
  return (
    <g>
      {beads.map(([x, y], index) => (
        <circle key={index} cx={x} cy={y} r={2.1} fill={index % 8 === 0 ? GOLD : ACCENT} stroke="none" />
      ))}
      <path d="M19 -5.500Q25 -4 27 -2" {...thin} />
      <circle cx={27.5} cy={-2.2} r={1.9} fill={GOLD} stroke="none" />
      <path d="M29 -2L35 -4M29 -1.800L36 -1.600M29 -1.400L35 0.400" {...thin} />
    </g>
  );
}

export function PlateOfDates() {
  const dates = [
    [-9, -11.5, 12],
    [0, -12, -8],
    [9, -11.5, -16],
    [-4.5, -16, -10],
    [5, -16, 14],
    [0, -20, 4],
  ] as const;
  return (
    <g>
      {dates.map(([x, y, turn]) => (
        <g key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <ellipse rx={5.4} ry={3} fill={DATE} {...thin} />
        </g>
      ))}
      <path d="M-20 -9H20Q17 -1 7 0H-7Q-17 -1 -20 -9Z" fill={SURFACE} />
    </g>
  );
}

/** Rose sherbet, the red drink on almost every table at sunset. */
export function Sherbet() {
  return (
    <g>
      <path d="M3 -21L8 -36" />
      <path d="M-7.400 -19L-6 0H6L7.400 -19Z" fill={ROSE} stroke="none" />
      <path d="M-9 -28L-7 0H7L9 -28Z" />
      <path d="M-4 -12h4v4h-4zM1 -7h3.600v3.600h-3.600z" {...thin} opacity={0.6} />
    </g>
  );
}

// ---- Both Eids --------------------------------------------------------------

/** Sheer khurma: milk, vermicelli and dates, the first thing eaten on Eid morning. */
export function SheerKhurma() {
  return (
    <g>
      <Steam y={-21} />
      <path d="M12 -15L23 -27" strokeWidth={2.2} />
      <path d="M-19 -15H19Q17 -2 6 0H-6Q-17 -2 -19 -15Z" fill={SURFACE} />
      <ellipse cy={-15} rx={19} ry={3.4} fill="#FCEBC4" />
      <path d="M-9 -15.500q3 -1.500 6 0M1 -14.600q3 -1.500 6 0" {...thin} />
      <circle cx={-3} cy={-14.4} r={1.1} fill={DATE} stroke="none" />
      <circle cx={8} cy={-15.8} r={1.1} fill={DATE} stroke="none" />
    </g>
  );
}

export function Bangles() {
  return (
    <g strokeWidth={2.4}>
      <circle cx={-9} cy={-11} r={10} stroke={LEAF} />
      <circle cx={-3} cy={-11} r={10} stroke={GOLD} />
      <circle cx={3} cy={-11} r={10} stroke={ROSE} />
      <circle cx={9} cy={-11} r={10} stroke={ACCENT} />
    </g>
  );
}

/** The envelope children wait for. */
export function EidiEnvelope() {
  return (
    <g transform="rotate(-5)">
      <path d="M-17 0V-22H17V0Z" fill={SURFACE} />
      <path d="M-17 -22L0 -9L17 -22" fill={MID} />
      <path d="M1.800 -14.500A4 4 0 1 0 2.800 -8A3.300 3.300 0 1 1 1.800 -14.500Z" fill={GOLD} {...thin} />
    </g>
  );
}

/** Laddus on a stand. */
export function Sweets() {
  const sweets = [
    [-9, -15],
    [0, -15],
    [9, -15],
    [-4.5, -22],
    [4.5, -22],
    [0, -29],
  ] as const;
  return (
    <g>
      {sweets.map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={4.5} fill="#F3B14F" />
      ))}
      <path d="M-18 -10.500H18L15 -7H-15Z" fill={SURFACE} />
      <path d="M-2 -7V-3M2 -7V-3M-8 0Q-7 -3 0 -3Q7 -3 8 0Z" fill={SURFACE} />
    </g>
  );
}

/** Attar, worn to the Eid prayer. */
export function Attar() {
  return (
    <g>
      <path d="M-9 0Q-13 -8 -7 -15L-3 -19H3L7 -15Q13 -8 9 0Z" fill={SURFACE} />
      <path d="M-10 -5Q0 -2 10 -5L9 0H-9Z" fill={GOLD} stroke="none" />
      <path d="M-9 0Q-13 -8 -7 -15L-3 -19H3L7 -15Q13 -8 9 0Z" />
      <path d="M-3.500 -19V-23H3.500V-19Z" fill={MID} />
      <path d="M0 -23Q-5 -28 0 -33Q5 -28 0 -23Z" fill={ACCENT} />
    </g>
  );
}

// ---- Eid al-Adha ------------------------------------------------------------

/** A goat dressed up for the day, as they are all over Pakistan. */
export function Goat() {
  const garland = [
    [11.5, -33],
    [13, -29.2],
    [16, -26.6],
    [19.8, -25.6],
    [23.4, -26.6],
  ] as const;
  return (
    <g>
      <path d="M-16 -14L-17 0M-10.500 -13L-10 0M9 -13L8.500 0M15 -15L16 0" strokeWidth={2.2} />
      <path d="M-21 -26Q-26 -28 -25 -33" strokeWidth={2.2} />
      <path
        d="M-22 -18Q-23 -28 -12 -29H6Q11 -30 14 -37L18 -45Q21 -49 27 -47L35 -42.500Q38 -40 34.500 -38L28 -36Q25 -34 24 -28Q22 -18 17 -14Q3 -9 -15 -13Q-21 -14 -22 -18Z"
        fill={SURFACE}
      />
      <path d="M20 -47.500Q17 -56 9 -55M23.500 -48.500Q22 -57 14.500 -58.500" strokeWidth={1.9} />
      <path d="M19.500 -44Q12 -43 11.500 -37.500Q17 -37 21.500 -41Z" fill={WOOD} />
      <circle cx={27.3} cy={-43} r={0.9} fill={INK} stroke="none" />
      <path d="M31 -37.500Q32 -32 28.500 -30.500" {...thin} />
      {garland.map(([x, y], index) => (
        <circle key={index} cx={x} cy={y} r={2.5} fill={index % 2 ? GOLD : ROSE} stroke="none" />
      ))}
    </g>
  );
}

/** Faisal Mosque in Islamabad. */
export function FaisalMosque() {
  return (
    <g fill={SURFACE}>
      {[-31, 31].map((x) => (
        <path key={x} d={`M${x - 1.6} 0L${x - 1.2} -38L${x} -52L${x + 1.2} -38L${x + 1.6} 0Z`} />
      ))}
      <path d="M-27 0L0 -31L27 0Z" />
      <path d="M0 -31L-13 0H13Z" fill={MID} />
      <path d="M0 -17L-7 0H7Z" fill={GOLD} {...thin} />
      <path d="M0 -31V-36" />
      {[-20, 20].map((x) => (
        <path key={x} d={`M${x - 1.6} 0L${x - 1.2} -34L${x} -47L${x + 1.2} -34L${x + 1.6} 0Z`} />
      ))}
    </g>
  );
}

export function Hay() {
  return (
    <g>
      <path d="M-13 0Q-15 -9 -8 -14M-8 0Q-9 -11 -2 -17M-2 0Q-2 -12 3 -18M4 0Q4 -10 9 -15M10 0Q11 -7 15 -10" stroke={ACCENT} />
      <path d="M-9 -4Q0 -7 11 -4" stroke={GOLD} strokeWidth={2.6} />
    </g>
  );
}

// ---- 14 August --------------------------------------------------------------

export function PakistanFlag() {
  return (
    <g>
      <path d="M0 0V-62" strokeWidth={1.9} />
      <circle cy={-63.5} r={1.7} fill={GOLD} />
      <path d="M0 -61Q12 -65 24 -61T47 -61V-33Q36 -29 24 -33T0 -33Z" fill={SURFACE} />
      <path d="M11.500 -62.700Q18 -63.200 24 -61T47 -61V-33Q36 -29 24 -33Q18 -35.200 11.500 -34.700Z" fill="#1F8057" />
      <path d="M33 -53.500A8 8 0 1 0 34.500 -41.500A6.600 6.600 0 1 1 33 -53.500Z" fill="#FFFFFF" stroke="none" />
      <path d="M36 -51l0.900 2.200 2.400 0.200 -1.800 1.500 0.600 2.300 -2.100 -1.300 -2 1.300 0.600 -2.300 -1.900 -1.500 2.400 -0.200z" fill="#FFFFFF" stroke="none" />
    </g>
  );
}

export function MinarEPakistan() {
  return (
    <g fill={SURFACE}>
      <path d="M-21 0V-3H21V0ZM-16 -3V-6H16V-3Z" />
      <path d="M-13 -6Q-15 -14 -5 -18H5Q15 -14 13 -6Z" fill={MID} />
      <path d="M-6.500 -6Q-8 -13 -2.500 -18M6.500 -6Q8 -13 2.500 -18M0 -6V-18" {...thin} />
      <path d="M-5 -18L-3.200 -50H3.200L5 -18Z" />
      <path d="M-4.600 -25H4.600M-4.200 -32H4.200M-3.800 -39H3.800M-3.500 -45H3.500" {...thin} />
      <path d="M-5.500 -50H5.500L4 -53H-4Z" />
      <path d="M-3.500 -53Q-3.500 -59 0 -61Q3.500 -59 3.500 -53Z" fill={GOLD} />
      <path d="M0 -61V-67" />
    </g>
  );
}

/** Jasmine is Pakistan's national flower. */
export function Jasmine() {
  return (
    <g>
      <path d="M-5 0Q-7 -10 -6 -19M6 0Q9 -8 9 -13" stroke={ACCENT} />
      <path d="M-6 -6Q-15 -7 -16 -13Q-8 -14 -6 -6ZM7 -4Q15 -4 17 -9Q10 -11 7 -4Z" fill={LEAF} {...thin} />
      <Blossom x={-6} y={-24} size={1} />
      <Blossom x={9.5} y={-17} size={0.8} />
    </g>
  );
}

function Blossom({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse key={angle} cy={-5.6} rx={3.2} ry={5} transform={`rotate(${angle})`} fill={SURFACE} {...thin} />
      ))}
      <circle r={1.9} fill={GOLD} stroke="none" />
    </g>
  );
}

/** The little oil lamps people put along their walls that night. */
export function Lamp() {
  return (
    <g>
      <path d="M0 -10Q-5 -16 0 -24Q5 -16 0 -10Z" fill={GOLD} className="glow" />
      <path d="M-12 -9Q0 -12 12 -9Q10 0 4 0H-4Q-10 0 -12 -9Z" fill={CLAY} />
      <path d="M-9.500 -4.500Q0 -6.500 9.500 -4.500" {...thin} />
    </g>
  );
}

// ---- New Year and Christmas -------------------------------------------------

/** One minute to midnight. */
export function Clock() {
  return (
    <g>
      <path d="M-11 -4L-14 0M11 -4L14 0" />
      <path d="M-13 -40Q-19 -44 -14 -48Q-8 -50 -6 -45M13 -40Q19 -44 14 -48Q8 -50 6 -45" fill={GOLD} />
      <circle cy={-23} r={20} fill={SURFACE} />
      {Array.from({ length: 12 }, (_, hour) => (
        <path key={hour} d={`M0 ${-23 - 17}V${-23 - (hour % 3 === 0 ? 13.5 : 15.5)}`} transform={`rotate(${hour * 30} 0 -23)`} {...thin} />
      ))}
      <path d="M0 -23L-0.800 -33" strokeWidth={2.2} />
      <path d="M0 -23L-1.600 -37.500" />
      <circle cy={-23} r={1.5} fill={ACCENT} stroke="none" />
    </g>
  );
}

/** The year, with snow on every digit. */
export function SnowyYear({ year }: { year: number }) {
  return (
    <g>
      {String(year)
        .split("")
        .map((digit, index) => {
          const x = (index - 1.5) * 27;
          return (
            <g key={index}>
              <text
                x={x}
                y={-0.5}
                textAnchor="middle"
                fontSize={46}
                fontWeight={700}
                fill={MID}
                stroke={INK}
                strokeWidth={1.4}
                style={{ fontFamily: '"Schibsted Grotesk Variable", sans-serif' }}
              >
                {digit}
              </text>
              <path
                d={`M${x - 12} -29Q${x - 13} -36 ${x - 6} -36.500Q${x} -39 ${x + 6} -36.500Q${x + 13} -36 ${x + 12} -29.500Q${x + 9} -31.500 ${x + 6} -28.500Q${x + 3} -31.500 ${x} -29.500Q${x - 4} -32 ${x - 6} -28.500Q${x - 9} -31.500 ${x - 12} -29Z`}
                fill="rgb(var(--snow))"
                {...thin}
              />
            </g>
          );
        })}
    </g>
  );
}

/** A cup of chai, because it is cold. */
export function Chai() {
  return (
    <g>
      <Steam y={-21} />
      <path d="M9 -14Q17 -14 16 -8Q15 -3 7 -4" />
      <path d="M-11 -16H10Q11 -3 5 -2.500H-6Q-12 -3 -11 -16Z" fill={SURFACE} />
      <path d="M-10.800 -12.500H9.800" {...thin} />
      <path d="M-16 -2.500H15L11 0H-12Z" fill={MID} />
    </g>
  );
}

export function Pine({ star = false }: { star?: boolean }) {
  return (
    <g>
      <path d="M-3 0V-7H3V0Z" fill={WOOD} />
      <path d="M-20 -7H20L9 -22H-9Z" fill={LEAF} />
      <path d="M-15 -22H15L7 -36H-7Z" fill={LEAF} />
      <path d="M-10.500 -36H10.500L0 -53Z" fill={LEAF} />
      {[
        [-9, -11, ROSE],
        [5, -13, GOLD],
        [-3, -26, GOLD],
        [7, -26, ROSE],
        [-1, -40, ROSE],
      ].map(([x, y, fill]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={2.2} fill={fill as string} stroke="none" />
      ))}
      {star && <path d="M0 -62l2 4.800 5.200 0.400 -4 3.400 1.300 5 -4.500 -2.700 -4.500 2.700 1.300 -5 -4 -3.400 5.200 -0.400z" fill={GOLD} {...thin} className="glow" />}
    </g>
  );
}

export function HangingBell({ drop = 8 }: { drop?: number }) {
  return (
    <Hanging drop={drop}>
      <circle cy={23.5} r={2.6} fill={INK} stroke="none" />
      <path d="M-12 21Q-8 18 -8 11Q-8 2 0 1Q8 2 8 11Q8 18 12 21Z" fill={GOLD} />
      <path d="M0 1Q-8 -4 -7 2Q-5 5 0 1Q8 -4 7 2Q5 5 0 1Z" fill={ROSE} {...thin} />
    </Hanging>
  );
}

export function Candle() {
  return (
    <g>
      <path d="M0 -29Q-5 -35 0 -43Q5 -35 0 -29Z" fill={GOLD} className="glow" />
      <path d="M0 -25V-29" {...thin} />
      <path d="M-6 -3V-25H6V-3Z" fill="#FFF1D2" />
      <path d="M-6 -21Q-3 -18 -2 -21T6 -20" {...thin} />
      <path d="M-13 -3H13Q11 0 5 0H-5Q-11 0 -13 -3Z" fill={WOOD} />
    </g>
  );
}

export function Gift() {
  return (
    <g>
      <path d="M-15 0V-17H15V0Z" fill={ROSE} />
      <path d="M-17.500 -17V-23H17.500V-17Z" fill={ROSE} />
      <path d="M-3 0V-23H3V0Z" fill={GOLD} />
      <path d="M0 -23Q-12 -34 -12 -26Q-11 -22 0 -23Q12 -34 12 -26Q11 -22 0 -23Z" fill={GOLD} />
    </g>
  );
}
