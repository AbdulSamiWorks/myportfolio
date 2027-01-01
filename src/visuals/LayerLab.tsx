import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Layers2, Layers3 } from "lucide-react";
import { useSeen } from "../ui/useSeen.ts";

interface Palette {
  name: string;
  back: string;
  ray: string;
  words: string;
}

const PALETTES: Palette[] = [
  { name: "Cream", back: "#F4E7CB", ray: "#EEDBB4", words: "#2F4A3E" },
  { name: "Clay", back: "#D98E6A", ray: "#E29E7D", words: "#FFF6E6" },
  { name: "Orchard", back: "#2F6650", ray: "#38745C", words: "#F6E7C6" },
];

const LAYERS = ["Background", "Foreground", "Logo and words"] as const;

/**
 * The idea behind the text-to-design system: three layers instead of one flat
 * picture. Drag the fruit, change the colours, pull the layers apart.
 */
export function LayerLab() {
  const [apart, setApart] = useState(false);
  const [palette, setPalette] = useState(0);
  const [fruit, setFruit] = useState({ x: 0, y: 0 });
  const grab = useRef<{ id: number; x: number; y: number; scale: number } | null>(null);
  const colors = PALETTES[palette];

  // It comes apart once by itself, because that is the whole idea of it.
  const [holder, seen] = useSeen<HTMLDivElement>(0.6);
  const touched = useRef(false);
  useEffect(() => {
    if (!seen) return;
    const timer = window.setTimeout(() => !touched.current && setApart(true), 700);
    return () => window.clearTimeout(timer);
  }, [seen]);

  const onDown = (event: ReactPointerEvent<SVGGElement>) => {
    if (apart) return;
    touched.current = true;
    const svg = event.currentTarget.ownerSVGElement!;
    const scale = 300 / svg.getBoundingClientRect().width;
    grab.current = {
      id: event.pointerId,
      x: event.clientX * scale - fruit.x,
      y: event.clientY * scale - fruit.y,
      scale,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onMove = (event: ReactPointerEvent<SVGGElement>) => {
    const held = grab.current;
    if (!held || held.id !== event.pointerId) return;
    const keep = (value: number, limit: number) => Math.min(limit, Math.max(-limit, value));
    setFruit({
      x: keep(event.clientX * held.scale - held.x, 90),
      y: keep(event.clientY * held.scale - held.y, 90),
    });
  };
  const onUp = () => {
    grab.current = null;
  };

  const layer = (index: number) => ({
    transform: apart
      ? `rotateX(56deg) rotateZ(-38deg) translateZ(${(index - 1) * 96}px) scale(0.78)`
      : "rotateX(0deg) rotateZ(0deg) translateZ(0px) scale(1)",
  });

  return (
    <div ref={holder} className="panel overflow-hidden">
      <p className="border-b border-line px-5 py-4 leading-snug">
        <span className="text-soft">Someone types:</span> “poster for a mango festival, warm and fun”
      </p>

      <div className="relative flex items-center justify-center overflow-hidden bg-page px-4 py-9">
        <div className="relative aspect-[3/3.7] w-[min(16.5rem,62vw)]" style={{ perspective: "1100px" }}>
          <div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
            <Sheet style={layer(0)} label={apart ? LAYERS[0] : null}>
              <Background colors={colors} />
            </Sheet>
            <Sheet style={layer(1)} label={apart ? LAYERS[1] : null} clear>
              <g
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                transform={`translate(${fruit.x} ${fruit.y})`}
                style={{ cursor: apart ? "default" : "grab", touchAction: apart ? "auto" : "none" }}
                className="pointer-events-auto"
              >
                <Mangoes />
              </g>
            </Sheet>
            <Sheet style={layer(2)} label={apart ? LAYERS[2] : null} clear>
              <Words color={colors.words} />
            </Sheet>
          </div>
        </div>
      </div>

      <div className="border-t border-line p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="chip" onClick={() => {
              touched.current = true;
              setApart((value) => !value);
            }}
          >
            {apart ? <Layers2 size={18} /> : <Layers3 size={18} />}
            {apart ? "Put back" : "Pull apart"}
          </button>
          {PALETTES.map((option, index) => (
            <button
              key={option.name}
              type="button"
              aria-label={`${option.name} colours`}
              title={`${option.name} colours`}
              aria-pressed={index === palette}
              onClick={() => setPalette(index)}
              className="h-10 w-10 rounded-lg border border-line aria-pressed:shadow-[0_0_0_2px_rgb(var(--surface)),0_0_0_3.5px_rgb(var(--accent))]"
              style={{ background: option.back }}
            />
          ))}
        </div>
        <p className="mt-3 text-[0.97rem] leading-snug">
          {apart
            ? "Three layers, made separately, so each one can be changed."
            : "Drag the mangoes. Change the colours. It's still a design, not a flat picture."}
        </p>
        <p className="mt-1.5 text-[0.88rem] leading-snug text-soft">
          My own illustration of the idea. The client's designs are private.
        </p>
      </div>
    </div>
  );
}

function Sheet({
  children,
  style,
  label,
  clear = false,
}: {
  children: React.ReactNode;
  style: React.CSSProperties;
  label: string | null;
  clear?: boolean;
}) {
  return (
    <div
      className={`absolute inset-0 rounded-md border transition-transform duration-700 ${
        clear ? "pointer-events-none" : ""
      }`}
      style={{
        ...style,
        transitionTimingFunction: "cubic-bezier(0.3, 0.9, 0.3, 1)",
        borderColor: label ? "rgb(27 30 28 / 0.35)" : "transparent",
        background: clear && label ? "rgb(255 255 255 / 0.3)" : "transparent",
      }}
    >
      <svg viewBox="0 0 300 370" className="block h-full w-full overflow-visible">
        {children}
      </svg>
      {label && (
        <span className="absolute -bottom-3 right-1 whitespace-nowrap rounded-md border border-line bg-surface px-2 text-[0.95rem] font-medium sm:-bottom-1 sm:left-full sm:right-auto sm:ml-3">
          {label}
        </span>
      )}
    </div>
  );
}

function Background({ colors }: { colors: Palette }) {
  return (
    <g>
      <clipPath id="poster">
        <rect width={300} height={370} rx={6} />
      </clipPath>
      <g clipPath="url(#poster)">
        <rect width={300} height={370} fill={colors.back} style={{ transition: "fill 300ms" }} />
        {Array.from({ length: 14 }, (_, ray) => (
          <path
            key={ray}
            d="M150 196L124 -190H176Z"
            transform={`rotate(${(ray * 360) / 14} 150 196)`}
            fill={colors.ray}
            style={{ transition: "fill 300ms" }}
          />
        ))}
        <circle cx={150} cy={196} r={92} fill="#F0C276" />
        <path d="M0 316Q75 288 150 310T300 304V370H0Z" fill="#5B8A6E" />
      </g>
    </g>
  );
}

function Mangoes() {
  return (
    <g>
      <path
        d="M196 158C232 160 244 196 228 226C214 254 178 262 160 242C146 226 156 204 168 190C178 178 176 158 196 158Z"
        fill="#D9824A"
      />
      <path
        d="M118 142C160 136 186 172 180 214C174 254 130 276 98 258C70 242 70 208 84 186C96 168 92 146 118 142Z"
        fill="#E8A13F"
      />
      <path d="M150 176C158 196 154 222 140 238" fill="none" stroke="#F8D79A" strokeWidth={6} strokeLinecap="round" />
      <path d="M116 142C116 128 122 118 134 110" fill="none" stroke="#5A4632" strokeWidth={4} strokeLinecap="round" />
      <path d="M130 114C148 92 178 92 192 106C176 124 150 128 130 114Z" fill="#4C8265" />
      <path d="M130 114C148 112 166 108 192 106" fill="none" stroke="#3A6A51" strokeWidth={2} />
      <path d="M124 122C108 100 84 98 70 110C84 128 104 132 124 122Z" fill="#3A6A51" />
    </g>
  );
}

function Words({ color }: { color: string }) {
  return (
    <g style={{ fontFamily: '"Schibsted Grotesk Variable", sans-serif' }} fontWeight={700}>
      <text x={24} y={62} fontSize={47} letterSpacing={-1.6} fill={color} style={{ transition: "fill 300ms" }}>
        Mango
      </text>
      <text x={25} y={90} fontSize={23} fontWeight={500} letterSpacing={-0.4} fill={color} style={{ transition: "fill 300ms" }}>
        festival
      </text>
      <g transform="translate(262 52)">
        <circle r={17} fill="#FFF8EA" />
        <path d="M-7 4C-7 -7 7 -10 8 2C8 9 -3 11 -7 4Z" fill="#E8A13F" />
      </g>
    </g>
  );
}
