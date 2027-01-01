import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Layers2, Layers3 } from "lucide-react";

const INK = "#0A0A0A";

interface Palette {
  name: string;
  back: string;
  ray: string;
  words: string;
}

const PALETTES: Palette[] = [
  { name: "Sunrise", back: "#FF8F70", ray: "#FFB59E", words: "#FEFFF0" },
  { name: "Evening", back: "#2563EB", ray: "#5B8DF5", words: "#FACC15" },
  { name: "Orchard", back: "#3FA35F", ray: "#6CC188", words: "#FEFFF0" },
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

  const onDown = (event: ReactPointerEvent<SVGGElement>) => {
    if (apart) return;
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
    <div className="sheet flex h-full flex-col">
      <p className="border-b-4 border-ink px-4 py-3 text-[1.05rem] font-medium leading-snug">
        <span className="font-bold">Someone types:</span> “poster for a mango festival, warm and fun”
      </p>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-cream px-4 py-6">
        <div className="relative aspect-[3/3.7] w-[min(15.5rem,62vw)]" style={{ perspective: "1100px" }}>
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

      <div className="border-t-4 border-ink p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="chip" onClick={() => setApart((value) => !value)}>
            {apart ? <Layers2 size={18} /> : <Layers3 size={18} />}
            {apart ? "Put it back together" : "Pull the layers apart"}
          </button>
          {PALETTES.map((option, index) => (
            <button
              key={option.name}
              type="button"
              aria-label={`${option.name} colours`}
              title={`${option.name} colours`}
              aria-pressed={index === palette}
              onClick={() => setPalette(index)}
              className="h-10 w-10 border-[3px] border-ink aria-pressed:shadow-[inset_0_0_0_4px_#fff]"
              style={{ background: option.back }}
            />
          ))}
        </div>
        <p className="mt-2.5 text-[0.95rem] leading-snug">
          {apart
            ? "Three layers, made separately, so each one can be changed."
            : "Drag the mangoes. Change the colours. It's still a design, not a flat picture."}
        </p>
        <p className="mt-1.5 text-[0.85rem] leading-snug text-ink/75">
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
      className={`absolute inset-0 border-4 border-ink transition-transform duration-700 ${
        clear ? "pointer-events-none" : ""
      }`}
      style={{
        ...style,
        transitionTimingFunction: "cubic-bezier(0.3, 1.2, 0.4, 1)",
        borderColor: clear && !label ? "transparent" : INK,
        background: clear ? (label ? "rgba(255,255,255,0.28)" : "transparent") : "#FFFFFF",
      }}
    >
      <svg viewBox="0 0 300 370" className="block h-full w-full overflow-visible">
        {children}
      </svg>
      {label && (
        <span className="absolute -bottom-1 left-full ml-2 whitespace-nowrap border-[3px] border-ink bg-white px-2 text-[0.95rem] font-bold">
          {label}
        </span>
      )}
    </div>
  );
}

function Background({ colors }: { colors: Palette }) {
  return (
    <g>
      <rect width={300} height={370} fill={colors.back} style={{ transition: "fill 300ms" }} />
      <clipPath id="poster">
        <rect width={300} height={370} />
      </clipPath>
      <g clipPath="url(#poster)">
        {Array.from({ length: 12 }, (_, ray) => (
          <path
            key={ray}
            d="M150 196L112 -190H188Z"
            transform={`rotate(${ray * 30} 150 196)`}
            fill={colors.ray}
            style={{ transition: "fill 300ms" }}
          />
        ))}
      </g>
      <circle cx={150} cy={196} r={92} fill="#FACC15" stroke={INK} strokeWidth={5} />
      <path d="M0 312Q75 284 150 306T300 300V370H0Z" fill="#22A055" stroke={INK} strokeWidth={5} />
    </g>
  );
}

function Mangoes() {
  return (
    <g stroke={INK} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
      <path
        d="M196 158C232 160 244 196 228 226C214 254 178 262 160 242C146 226 156 204 168 190C178 178 176 158 196 158Z"
        fill="#FB923C"
      />
      <path
        d="M118 142C160 136 186 172 180 214C174 254 130 276 98 258C70 242 70 208 84 186C96 168 92 146 118 142Z"
        fill="#FDBA2D"
      />
      <path d="M150 176C158 196 154 222 140 238" fill="none" stroke="#FFFFFF" strokeWidth={8} />
      <path d="M116 142C116 128 122 118 134 110" fill="none" />
      <path d="M130 114C148 92 178 92 192 106C176 124 150 128 130 114Z" fill="#22C55E" />
      <path d="M130 114C148 112 166 108 192 106" fill="none" strokeWidth={3} />
      <path d="M124 122C108 100 84 98 70 110C84 128 104 132 124 122Z" fill="#16A34A" />
    </g>
  );
}

function Words({ color }: { color: string }) {
  return (
    <g fontFamily='"Dela Gothic One", sans-serif' textAnchor="middle">
      <text
        x={150}
        y={66}
        fontSize={58}
        fill={color}
        stroke={INK}
        strokeWidth={9}
        paintOrder="stroke"
        strokeLinejoin="round"
        letterSpacing={-1}
        style={{ transition: "fill 300ms" }}
      >
        MANGO
      </text>
      <text
        x={150}
        y={344}
        fontSize={34}
        fill={color}
        stroke={INK}
        strokeWidth={8}
        paintOrder="stroke"
        strokeLinejoin="round"
        style={{ transition: "fill 300ms" }}
      >
        FESTIVAL
      </text>
      <g transform="translate(266 276)">
        <circle r={19} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
        <path d="M-8 4C-8 -8 8 -12 9 2C9 10 -4 13 -8 4Z" fill="#FDBA2D" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
}
