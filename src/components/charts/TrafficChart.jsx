import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { ChartCard, ChartTooltipBox } from './ChartCard';
import { formatNumber } from '../../utils/formatters';

export function TrafficChart({
  data = [],
  title = 'Traffic Sources',
  subtitle = 'Channel distribution across selected period',
}) {
  const totalVisitors = data.reduce((sum, item) => sum + item.visitors, 0);

  return (
    <ChartCard title={title} subtitle={subtitle}>
      <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
        <div className="relative h-[220px] w-full min-w-0">
          <ResponsiveContainer
            width="100%"
            height="100%"
            minWidth={0}
            initialDimension={{ width: 220, height: 220 }}
          >
            <PieChart>
              <Pie
                data={data}
                dataKey="visitors"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={84}
                paddingAngle={3}
                stroke="none"
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                content={
                  <ChartTooltipBox
                    valueFormatter={(val) => `${formatNumber(val)} visits`}
                  />
                }
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-medium text-text-muted">Visits</span>
            <span className="text-lg font-bold tabular-nums text-text-primary">
              {formatNumber(totalVisitors, { compact: true })}
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          {data.map((source) => (
            <div
              key={source.name}
              className="flex items-center justify-between rounded-[var(--radius-md)] border border-border/70 bg-bg-subtle/40 px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: source.color }}
                />
                <div>
                  <p className="text-xs font-medium text-text-primary">
                    {source.name}
                  </p>
                  <p className="text-[11px] text-text-muted tabular-nums">
                    {formatNumber(source.visitors)} visits · {source.conversionRate}% CVR
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold tabular-nums text-text-primary">
                {source.share}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </ChartCard>
  );
}
