/** A label, a thin bar and a number. `share` is how full the bar is, from 0 to 1. */
export function Meter({
  label,
  share,
  value,
  quiet = false,
}: {
  label: string;
  share: number;
  value: string;
  quiet?: boolean;
}) {
  return (
    <div className="mb-1.5 grid grid-cols-[9.2rem_1fr_4.2rem] items-center gap-3 text-[0.95rem]">
      <span>{label}</span>
      <span className="h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
        <span
          className={`block h-full origin-left rounded-full transition-transform duration-300 ease-out ${
            quiet ? "bg-soft/60" : "bg-accent"
          }`}
          style={{ transform: `scaleX(${Math.min(1, share)})` }}
        />
      </span>
      <span className="text-right font-medium tabular-nums">{value}</span>
    </div>
  );
}
