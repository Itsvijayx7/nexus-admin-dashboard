import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { ChartCard, ChartTooltipBox } from './ChartCard';
import { formatCurrency, cn } from '../../utils/formatters';

const GRANULARITY_OPTIONS = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

export function RevenueChart({
  data = [],
  granularity = 'daily',
  onGranularityChange,
  title = 'Revenue Analytics',
  subtitle = 'Current period revenue compared against previous period',
}) {
  return (
    <ChartCard
      title={title}
      subtitle={subtitle}
      actions={
        onGranularityChange ? (
          <div
            role="tablist"
            aria-label="Revenue granularity"
            className="inline-flex rounded-[var(--radius-md)] border border-border bg-bg-subtle/70 p-0.5"
          >
            {GRANULARITY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={granularity === opt.id}
                onClick={() => onGranularityChange(opt.id)}
                className={cn(
                  'rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                  granularity === opt.id
                    ? 'bg-bg-surface text-text-primary shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        ) : null
      }
    >
      <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#4F46E5]" />
          Current period
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#94A3B8]" />
          Previous period
        </span>
      </div>
      <div className="h-[270px] w-full min-w-0">
        <ResponsiveContainer
          width="100%"
          height="100%"
          minWidth={0}
          initialDimension={{ width: 560, height: 270 }}
        >
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="nexusRevFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--color-border)"
            />
            <XAxis
              dataKey="label"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              minTickGap={18}
            />
            <YAxis
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={56}
              tickFormatter={(v) => formatCurrency(v, { compact: true, decimals: 0 })}
            />
            <Tooltip
              content={
                <ChartTooltipBox
                  valueFormatter={(val) => formatCurrency(val, { decimals: 0 })}
                />
              }
            />
            <Area
              type="monotone"
              dataKey="previousRevenue"
              name="Previous Period"
              stroke="#94A3B8"
              strokeWidth={1.75}
              strokeDasharray="4 4"
              fill="transparent"
            />
            <Area
              type="monotone"
              dataKey="revenue"
              name="Current Period"
              stroke="#4F46E5"
              strokeWidth={2.25}
              fill="url(#nexusRevFill)"
              activeDot={{ r: 4, strokeWidth: 0, fill: '#4F46E5' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
