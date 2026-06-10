import { statusOf, STATUS_META } from "@/lib/fodmap-engine";

export function FodmapRing({
  pct,
  size = 64,
  sw = 7,
  label,
  showVal = true,
}: {
  pct: number;
  size?: number;
  sw?: number;
  label?: string;
  showVal?: boolean;
}) {
  const r = (size - sw) / 2;
  const C = 2 * Math.PI * r;
  const fillPct = Math.max(0, Math.min(100, pct));
  const off = C * (1 - fillPct / 100);
  const st = statusOf(pct);
  const col = STATUS_META[st].color;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="-rotate-90"
          aria-hidden
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--fm-line)"
            strokeWidth={sw}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={col}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={off}
          />
        </svg>
        {showVal && (
          <div
            className="tnum absolute inset-0 flex items-center justify-center font-semibold tracking-tight"
            style={{ fontSize: size * 0.235, color: col }}
          >
            {Math.round(pct)}
          </div>
        )}
      </div>
      {label && (
        <span className="text-center text-[12.5px] font-semibold tracking-tight text-[var(--fm-ink-2)]">
          {label}
        </span>
      )}
    </div>
  );
}
