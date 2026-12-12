import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ChartCard } from './ChartCard';
import { formatNumber } from '../../utils/formatters';

export function OrderStatusChart({ data = [] }) {
  const total = Math.max(
    1,
    data.reduce((sum, item) => sum + item.count, 0)
  );

  return (
    <ChartCard
      title="Order Status Breakdown"
      subtitle="Live fulfillment distribution across active orders"
      actions={
        <Link
          to="/orders"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          Manage orders
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      {/* Stacked horizontal progress bar */}
      <div
        className="mb-5 flex h-3 w-full overflow-hidden rounded-full bg-bg-subtle"
        aria-label="Order status proportion bar"
      >
        {data.map((item) => {
          const pct = (item.count / total) * 100;
          if (pct <= 0) return null;
          return (
            <div
              key={item.status}
              style={{ width: `${pct}%`, backgroundColor: item.color }}
              title={`${item.status}: ${item.count}`}
              className="h-full transition-all duration-300"
            />
          );
        })}
      </div>

      <div className="space-y-3">
        {data.map((item) => {
          const pct = ((item.count / total) * 100).toFixed(1);
          return (
            <div key={item.status} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium text-text-primary">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.status}
                </span>
                <span className="tabular-nums text-text-secondary">
                  <strong className="font-semibold text-text-primary">
                    {formatNumber(item.count)}
                  </strong>{' '}
                  ({pct}%)
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </ChartCard>
  );
}
