import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Badge, getStatusBadgeVariant } from '../common/Badge';
import { formatCurrency, formatNumber } from '../../utils/formatters';

export function TopProducts({ products = [] }) {
  return (
    <section className="surface-card flex flex-col">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Top Products</h2>
          <p className="mt-0.5 text-xs text-text-secondary">
            Highest revenue SKUs and live stock status
          </p>
        </div>
        <Link
          to="/products"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          Catalog
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-border">
        {products.map((product) => (
          <Link
            key={product.id}
            to={`/products?search=${encodeURIComponent(product.id)}`}
            className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-bg-hover/70"
          >
            <div className="flex min-w-0 items-center gap-3">
              <img
                src={product.image}
                alt={product.name}
                className="h-10 w-10 shrink-0 rounded-[var(--radius-md)] border border-border object-cover bg-bg-subtle"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-text-primary">
                  {product.name}
                </p>
                <p className="mt-0.5 text-[11px] text-text-muted tabular-nums">
                  {formatNumber(product.sales)} sales · {product.category}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className="text-xs font-semibold tabular-nums text-text-primary">
                {formatCurrency(product.revenue, { decimals: 0 })}
              </span>
              <Badge variant={getStatusBadgeVariant(product.status)}>
                {product.status}
              </Badge>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
