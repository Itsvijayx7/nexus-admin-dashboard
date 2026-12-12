import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { ChartCard, ChartTooltipBox } from './ChartCard';
import { formatNumber } from '../../utils/formatters';

export function CustomerChart({
  data = [],
  title = 'Customer Analytics',
  subtitle = 'New customer acquisition vs returning buyers',
}) {
  return (
    <ChartCard title={title} subtitle={subtitle}>
      <div className="mb-3 flex items-center gap-4 text-xs text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#0EA5E9]" />
          New Customers
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
          Returning Customers
        </span>
      </div>
      <div className="h-[250px] w-full min-w-0">
        <ResponsiveContainer
          width="100%"
          height="100%"
          minWidth={0}
          initialDimension={{ width: 480, height: 250 }}
        >
          <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
              width={40}
            />
            <Tooltip
              content={
                <ChartTooltipBox
                  valueFormatter={(val) => `${formatNumber(val)} accounts`}
                />
              }
            />
            <Line
              type="monotone"
              dataKey="returningCustomers"
              name="Returning"
              stroke="#10B981"
              strokeWidth={2.2}
              dot={false}
              activeDot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="newCustomers"
              name="New"
              stroke="#0EA5E9"
              strokeWidth={2.2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
