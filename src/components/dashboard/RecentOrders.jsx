import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Avatar } from '../common/Avatar';
import { Badge, getStatusBadgeVariant } from '../common/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function RecentOrders({ orders = [] }) {
  const recent = orders.slice(0, 6);

  return (
    <section className="surface-card flex flex-col">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Recent Orders</h2>
          <p className="mt-0.5 text-xs text-text-secondary">
            Latest checkout activity across regions
          </p>
        </div>
        <Link
          to="/orders"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          View all
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-bg-subtle/50 text-text-secondary">
              <th className="px-4 py-2.5 font-medium">Order</th>
              <th className="px-4 py-2.5 font-medium">Customer</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="px-4 py-2.5 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {recent.map((order) => (
              <tr key={order.id} className="hover:bg-bg-hover/70 transition-colors">
                <td className="px-4 py-3 font-mono font-medium text-text-primary whitespace-nowrap">
                  <Link
                    to={`/orders?search=${order.id}`}
                    className="hover:text-primary hover:underline"
                  >
                    {order.id}
                  </Link>
                  <p className="font-sans text-[11px] font-normal text-text-muted">
                    {formatDate(order.orderDate)}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      src={order.customerAvatar}
                      name={order.customerName}
                      size="xs"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-text-primary max-w-[140px]">
                        {order.customerName}
                      </p>
                      <p className="truncate text-[11px] text-text-muted max-w-[140px]">
                        {order.items.length} item{order.items.length > 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <Badge variant={getStatusBadgeVariant(order.status)} dot>
                    {order.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right font-semibold tabular-nums text-text-primary whitespace-nowrap">
                  {formatCurrency(order.totalAmount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
