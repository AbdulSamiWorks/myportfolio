import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { isDarkMode, whenLookChanges } from "../shared/draw.ts";
import { isRain, isSnow, type SceneId } from "./scenes.ts";
import { describeWeather, type Weather } from "./sky.ts";
import { shownScene, useSeason } from "./store.ts";

/** Every outline in the picture. Darker than the hills, lighter than the text. */
const LINE = "#51605A";
const LINE_IN_THE_DARK = "#8C9A96";
const TIME_ZONE = "Asia/Karachi";

/** Hours since midnight in Islamabad, for example 14.5 at half past two. */
export function hourInIslamabad(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
    timeZone: TIME_ZONE,
  }).formatToParts(date);
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return read("hour") + read("minute") / 60;
}

function clock(date: Date): string {
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  }).format(date);
}

interface Look {
  sky: string;
  far: string;
  near: string;
  ground: string;
  /** Night there, or dark mode here: light text and light outlines. */
  dark: boolean;
}

/** In dark mode the day is dimmed too, so the page doesn't end in a bright flash. */
function dimmedLookAt(hour: number): Look {
  if (hour >= 5.2 && hour < 7.2) return { sky: "#2C2A2E", far: "#37353C", near: "#302F36", ground: "#2A3430", dark: true };
  if (hour >= 7.2 && hour < 17) return { sky: "#212B28", far: "#2C3934", near: "#26322E", ground: "#2A3832", dark: true };
  if (hour >= 17 && hour < 19.4) return { sky: "#302A28", far: "#3B3433", near: "#332E2F", ground: "#2A3430", dark: true };
  return lookAt(hour, false);
}

function lookAt(hour: number, grey: boolean): Look {
  if (hour < 5.2 || hour >= 19.4) {
    return { sky: "#1B2430", far: "#27333F", near: "#222D38", ground: "#1E2A2C", dark: true };
  }
  if (hour < 7.2) {
    return { sky: "#F6E9E1", far: "#DAD3DA", near: "#C5C6CE", ground: "#C3D2C8", dark: false };
  }
  if (hour >= 17) {
    return { sky: "#F7E6D8", far: "#DCCBC8", near: "#C6BEC2", ground: "#C2CFC4", dark: false };
  }
  if (grey) {
    return { sky: "#EAEEED", far: "#D3DBD9", near: "#C2CDCA", ground: "#C5D3CA", dark: false };
  }
  return { sky: "#EBF1EE", far: "#D5E2DA", near: "#C0D3C8", ground: "#B9CFC1", dark: false };
}

const TREES: Record<"winter" | "spring" | "summer" | "autumn", string[]> = {
  winter: ["#8FAE9E", "#A3BDAF"],
  // Jacaranda season: in April whole streets of Islamabad turn purple.
  spring: ["#C6B5DC", "#D4C7E5", "#9DBBA9"],
  summer: ["#8DB39E", "#A2C3AF"],
  autumn: ["#D3A06C", "#DDBA83", "#C08862"],
};

function treesFor(id: SceneId | undefined, date: Date): string[] {
  if (id === "spring" || id === "summer" || id === "autumn" || id === "winter") return TREES[id];
  if (id === "new-year" || id === "christmas" || id === "snow") return TREES.winter;
  const month = date.getMonth();
  if (month <= 1 || month === 11) return TREES.winter;
  if (month <= 4) return TREES.spring;
  if (month <= 7) return TREES.summer;
  return TREES.autumn;
}

/**
 * Islamabad as it is at this moment: the real hour, the real weather. Whatever
 * is passed in as children sits in the sky.
 */
export function Islamabad({ children }: { children: ReactNode }) {
  const season = useSeason();
  const scene = shownScene(season);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 20_000);
    return () => window.clearInterval(timer);
  }, []);

  const weather: Weather | undefined = season.sky?.home;
  const hour = hourInIslamabad(now);
  const code = weather?.code ?? 0;
  const wet = isRain(code);
  const foggy = code === 45 || code === 48;
  const grey = wet || foggy || isSnow(code) || code === 3;
  const darkMode = useSyncExternalStore(whenLookChanges, isDarkMode);
  const look = darkMode ? dimmedLookAt(hour) : lookAt(hour, grey);
  const line = look.dark ? LINE_IN_THE_DARK : LINE;
  const isNight = hour < 5.2 || hour >= 19.4;
  const snowy = scene?.air === "snow";
  const trees = treesFor(scene?.id, now);

  return (
    <div
      className={`relative overflow-hidden text-ink ${look.dark ? "night" : ""}`}
      style={{ background: look.sky }}
    >
      {isNight && <Stars />}
      <div className="relative z-10">{children}</div>

      <div className="relative mt-10 h-[15.5rem] sm:h-[18rem] lg:mt-6 lg:h-[21rem]">
        <svg
          viewBox="0 0 1440 360"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-0 h-full w-full overflow-visible"
          role="img"
          stroke={line}
          strokeWidth={1.6}
          strokeLinejoin="round"
          aria-label="Faisal Mosque and the Margalla Hills in Islamabad"
        >
          <SunOrMoon hour={hour} />
          {(grey || code === 2) && !look.dark && <Cloud x={300} y={54} scale={1.25} />}
          {(grey || code === 2) && !look.dark && <Cloud x={980} y={30} scale={1} />}

          <path
            d="M-20 250Q90 150 210 186Q300 212 380 148Q470 84 590 140Q660 172 740 128Q860 66 980 136Q1060 182 1150 138Q1270 82 1460 190V380H-20Z"
            fill={look.far}
          />
          {snowy && (
            <path
              d="M330 184Q350 166 380 148Q470 84 590 140Q560 138 540 152Q520 142 496 158Q474 138 448 158Q420 146 400 168Q372 160 330 184ZM790 102Q880 72 980 136Q952 132 934 146Q914 130 890 146Q868 122 846 132Q822 112 790 102Z"
              fill={look.dark ? "#D9E0E4" : "#FFFFFF"}
            />
          )}
          <path
            d="M-20 300Q120 214 270 246Q400 274 520 226Q700 168 880 232Q1010 276 1140 232Q1290 184 1460 262V380H-20Z"
            fill={look.near}
          />

          <Mosque dark={look.dark} lit={isNight} />

          <path
            d="M-20 322Q300 292 720 304Q1140 292 1460 324V380H-20Z"
            fill={snowy ? (look.dark ? "#D9E0E4" : "#FFFFFF") : look.ground}
          />
          {TREE_SPOTS.map(([x, y, size], index) => (
            <Tree
              key={x}
              x={x}
              y={y}
              size={size}
              color={trees[index % trees.length]}
              pine={snowy}
            />
          ))}
          {foggy && (
            <g fill="#FFFFFF" opacity={0.72}>
              <rect x={-20} y={196} width={1500} height={26} />
              <rect x={-20} y={242} width={1500} height={34} />
              <rect x={-20} y={296} width={1500} height={22} />
            </g>
          )}
          {wet && <RainLines />}
        </svg>

        <p className="absolute bottom-4 left-4 z-10 max-w-[17rem] rounded-lg border border-line bg-surface px-3.5 py-2 text-[0.95rem] font-medium leading-snug text-ink sm:left-6 sm:max-w-none lg:left-8">
          {clock(now)} in Islamabad
          {weather && `, ${weather.temperature}° and ${describeWeather(weather)}`}
        </p>
      </div>
    </div>
  );
}

function SunOrMoon({ hour }: { hour: number }) {
  const day = hour >= 5.2 && hour < 19.4;
  const t = day ? (hour - 5.2) / 14.2 : ((hour + 24 - 19.4) % 24) / 9.8;
  const x = 180 + t * 1080;
  const y = 190 - Math.sin(t * Math.PI) * 124;
  return day ? (
    <circle cx={x} cy={y} r={34} className="fill-sand" stroke="none" />
  ) : (
    <path
      transform={`translate(${x} ${y})`}
      d="M14 -36A38 38 0 1 0 36 18A31 31 0 0 1 14 -36Z"
      fill="#EDE3C8"
      stroke="none"
    />
  );
}

function Cloud({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M14 44H98Q114 44 114 31Q114 19 100 19Q98 3 76 4Q64 -8 46 0Q34 5 32 16Q12 14 9 29Q7 44 14 44Z"
      fill="#FFFFFF"
    />
  );
}

/** Faisal Mosque: a desert tent in concrete, between four pencil minarets. */
function Mosque({ dark, lit }: { dark: boolean; lit: boolean }) {
  const wall = dark ? "#3E4A48" : "#FFFFFF";
  const shade = dark ? "#333F3D" : "#EEF2EF";
  const glass = lit ? "#E9CF94" : dark ? "#4B5A56" : "#DCE6E0";
  return (
    <g strokeLinejoin="round">
      {[-176, 176].map((x) => (
        <Minaret key={x} x={720 + x} base={306} height={232} color={wall} />
      ))}
      <path d="M556 306L592 262L720 158L848 262L884 306Z" fill={wall} />
      <path d="M592 262L720 158L650 306H556Z" fill={shade} />
      <path d="M848 262L720 158L790 306H884Z" fill={shade} />
      <path d="M720 158L650 306H790Z" fill={wall} />
      <path d="M720 214L682 306H758Z" fill={glass} />
      <path d="M720 214V306M701 260V306M739 260V306" strokeWidth={1.2} />
      <path d="M720 158V140" />
      <path d="M727 124A10 10 0 1 0 727 141A8 8 0 1 1 727 124Z" fill="#E6CB95" strokeWidth={1.2} />
      {[-118, 118].map((x) => (
        <Minaret key={x} x={720 + x} base={308} height={258} color={wall} />
      ))}
    </g>
  );
}

function Minaret({ x, base, height, color }: { x: number; base: number; height: number; color: string }) {
  const top = base - height;
  return (
    <>
      <path
        d={`M${x - 7} ${base}L${x - 5.5} ${top + 92}H${x + 5.5}L${x + 7} ${base}Z`}
        fill={color}
      />
      <path d={`M${x - 9} ${top + 92}H${x + 9}V${top + 78}H${x - 9}Z`} fill={color} />
      <path d={`M${x - 6} ${top + 78}L${x} ${top}L${x + 6} ${top + 78}Z`} fill={color} />
    </>
  );
}

const TREE_SPOTS: [number, number, number][] = [
  [52, 330, 1.1],
  [128, 338, 0.85],
  [232, 326, 1],
  [330, 334, 0.8],
  [428, 324, 1.05],
  [500, 334, 0.7],
  [944, 332, 0.75],
  [1016, 324, 1.05],
  [1120, 336, 0.85],
  [1214, 326, 1.1],
  [1310, 336, 0.8],
  [1394, 328, 1],
];

function Tree({
  x,
  y,
  size,
  color,
  pine,
}: {
  x: number;
  y: number;
  size: number;
  color: string;
  pine: boolean;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${size})`}
      strokeWidth={1.6 / size}
    >
      <path d="M-3 0V-18H3V0Z" fill="#B59E86" />
      {pine ? (
        <>
          <path d="M-25 -12H25L0 -52Z" fill={color} />
          <path d="M-19 -36H19L0 -74Z" fill={color} />
          <path d="M-9.5 -55L0 -74L9.5 -55Q4 -60 0 -54Q-4 -60 -9.5 -55Z" fill="#FFFFFF" strokeWidth={1.2 / size} />
        </>
      ) : (
        <path
          d="M-8 -16Q-30 -16 -27 -36Q-34 -56 -13 -60Q0 -76 14 -60Q34 -56 27 -36Q30 -16 8 -16Z"
          fill={color}
        />
      )}
    </g>
  );
}

function RainLines() {
  return (
    <g strokeWidth={1.2} strokeLinecap="round" opacity={0.5} className="rain-lines">
      {Array.from({ length: 64 }, (_, index) => {
        const x = (index * 173) % 1480;
        const y = (index * 97) % 380;
        return <path key={index} d={`M${x} ${y - 380}l-5 22M${x} ${y}l-5 22`} />;
      })}
    </g>
  );
}

function Stars() {
  return (
    <svg aria-hidden className="absolute inset-0 h-full w-full">
      {Array.from({ length: 46 }, (_, index) => (
        <circle
          key={index}
          cx={`${(index * 61.8) % 100}%`}
          cy={`${(index * 37.7) % 78}%`}
          r={index % 5 === 0 ? 2.4 : 1.4}
          fill="#EEF1F4"
        />
      ))}
    </svg>
  );
}
