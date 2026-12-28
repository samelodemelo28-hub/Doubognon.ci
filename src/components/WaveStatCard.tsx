import { ArrowUpRight, TrendingDown, TrendingUp } from 'lucide-react';

export function buildSmoothWavePaths(
  values: number[],
  width: number,
  height: number,
  padY = 8,
): { line: string; area: string; endX: number; endY: number } {
  const safe = values.length >= 2 ? values : [1, 1];
  const min = Math.min(...safe);
  const max = Math.max(...safe);
  const span = Math.max(1, max - min);
  const stepX = width / (safe.length - 1);
  const coords = safe.map((v, i) => ({
    x: Number((i * stepX).toFixed(1)),
    y: Number((height - padY - ((v - min) / span) * (height - padY * 2)).toFixed(1)),
  }));

  let line = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const cpX = Number(((prev.x + curr.x) / 2).toFixed(1));
    line += ` C ${cpX} ${prev.y}, ${cpX} ${curr.y}, ${curr.x} ${curr.y}`;
  }
  const last = coords[coords.length - 1];
  const area = `${line} L ${width} ${height} L 0 ${height} Z`;
  return { line, area, endX: last.x, endY: last.y };
}

export interface WaveStatCardProps {
  id: string;
  label: string;
  value: number;
  deltaLabel: string;
  actionHint: string;
  series: number[];
  tone: 'up' | 'down' | 'brown';
  onClick: () => void;
}

export function WaveStatCard({
  id,
  label,
  value,
  deltaLabel,
  actionHint,
  series,
  tone,
  onClick,
}: WaveStatCardProps) {
  const stroke =
    tone === 'up' ? '#16a34a' : tone === 'down' ? '#dc2626' : '#6b3e26';
  const badgeCls =
    tone === 'up'
      ? 'text-[#16a34a] bg-[#16a34a]/10'
      : tone === 'down'
      ? 'text-[#dc2626] bg-[#dc2626]/10'
      : 'text-[#4a2511] dark:text-[#e0b084] bg-[#4a2511]/10 dark:bg-[#e0b084]/12';
  const { line, area, endX, endY } = buildSmoothWavePaths(series, 200, 62, 10);
  const gradId = `proxi-wave-grad-${id}`;

  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full text-left bg-[var(--card)] border border-[var(--line)] hover:border-[#4a2511]/45 dark:hover:border-[#e0b084]/45 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-14px_rgba(74,37,17,0.28)] cursor-pointer overflow-hidden"
    >
      <div className="flex items-start justify-between gap-2 w-full">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[var(--mute)] truncate">{label}</p>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tabular-nums mt-0.5 leading-none">
            {value}
          </p>
        </div>
        <span className="shrink-0 w-7 h-7 rounded-full border border-[var(--line)] group-hover:border-[#4a2511]/45 flex items-center justify-center text-[var(--mute)] group-hover:text-[#4a2511] dark:group-hover:text-[#e0b084] transition-colors">
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      </div>

      <div className="w-full h-14 overflow-hidden -mx-0.5">
        <svg
          viewBox="0 0 200 62"
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
              <stop offset="100%" stopColor={stroke} stopOpacity="0.01" />
            </linearGradient>
          </defs>
          <path d={area} fill={`url(#${gradId})`} className="proxi-wave-area" />
          <path
            d={line}
            fill="none"
            stroke={stroke}
            strokeWidth="2.4"
            strokeLinecap="round"
            className="proxi-wave-line"
          />
          <circle
            cx={endX}
            cy={endY}
            r="5"
            fill={stroke}
            opacity="0.35"
            className="proxi-wave-dot"
          />
          <circle cx={endX} cy={endY} r="3" fill={stroke} />
        </svg>
      </div>

      <div className="flex items-center justify-between gap-2 w-full pt-0.5">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold tabular-nums ${badgeCls}`}
        >
          {tone === 'down' ? (
            <TrendingDown className="w-3 h-3" aria-hidden="true" />
          ) : (
            <TrendingUp className="w-3 h-3" aria-hidden="true" />
          )}
          {deltaLabel}
        </span>
        <span className="text-[11px] font-semibold text-[#4a2511] dark:text-[#e0b084] truncate group-hover:underline underline-offset-2">
          {actionHint}
        </span>
      </div>
    </button>
  );
}
