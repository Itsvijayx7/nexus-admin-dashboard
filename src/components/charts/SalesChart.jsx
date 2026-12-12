import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { ChartCard, ChartTooltipBox } from './ChartCard';
import { formatCurrency, formatNumber } from '../../utils/formatters';

export function SalesChart({
  data = [],
  title = 'Sales Analytics by Category',
  subtitle = 'Revenue and unit volume across product lines',
}) {
  return (
    <ChartCard title={title} subtitle={subtitle}>
      <div className="mb-3 flex items-center gap-4 text-xs text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#4F46E5]" />
          Category Revenue
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#10B981]" />
          Units Sold
        </span>
      </div>
      <div className="h-[270px] w-full min-w-0">
        <ResponsiveContainer
          width="100%"
          height="100%"
          minWidth={0}
          initialDimension={{ width: 480, height: 270 }}
        >
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--color-border)"
            />
            <XAxis
              dataKey="category"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={56}
              tickFormatter={(v) => formatCurrency(v, { compact: true, decimals: 0 })}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              hide
            />
            <Tooltip
              content={
                <ChartTooltipBox
                  valueFormatter={(val, entry) =>
                    entry.dataKey === 'revenue'
                      ? formatCurrency(val, { decimals: 0 })
                      : `${formatNumber(val)} units`
                  }
                />
              }
            />
            <Bar
              yAxisId="left"
              dataKey="revenue"
              name="Revenue"
              fill="#4F46E5"
              radius={[6, 6, 0, 0]}
              maxBarSize={32}
            />
            <Bar
              yAxisId="right"
              dataKey="sales"
              name="Units Sold"
              fill="#10B981"
              radius={[6, 6, 0, 0]}
              maxBarSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
