import { useId } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn, formatPercent } from '../../utils/formatters';

function MiniSparkline({ values = [], positive = true }) {
  const gradId = useId();
  if (!values || values.length < 2) return null;

  const width = 88;
  const height = 34;
  const pad = 2;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (width - pad * 2);
    const y = height - pad - ((v - min) / range) * (height - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const linePath = `M ${points.join(' L ')}`;
  const areaPath = `${linePath} L ${(width - pad).toFixed(1)},${height} L ${pad},${height} Z`;
  const strokeColor = positive ? '#10B981' : '#EF4444';

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StatCard({
  title,
  value,
  delta = 0,
  comparisonLabel = 'vs previous period',
  icon: Icon,
  sparkline,
  className = '',
}) {
  const isPositive = Number(delta) >= 0;

  return (
    <article
      className={cn(
        'surface-card flex flex-col justify-between p-4 transition-shadow duration-150 hover:shadow-sm sm:p-5',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-text-secondary">{title}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-text-primary">
            {value}
          </p>
        </div>
        {Icon ? (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-border bg-bg-subtle/70 text-primary">
            <Icon className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex items-end justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
              isPositive
                ? 'bg-success-soft text-success'
                : 'bg-error-soft text-error'
            )}
          >
            {isPositive ? (
              <TrendingUp className="h-3 w-3" aria-hidden="true" />
            ) : (
              <TrendingDown className="h-3 w-3" aria-hidden="true" />
            )}
            {formatPercent(delta, { decimals: 1, showSign: true })}
          </span>
          <span className="text-[11px] text-text-muted">{comparisonLabel}</span>
        </div>
        {sparkline ? (
          <MiniSparkline values={sparkline} positive={isPositive} />
        ) : null}
      </div>
    </article>
  );
}
