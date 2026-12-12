import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Plus,
  Download,
  Package,
  AlertTriangle,
  XCircle,
  Pencil,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { SearchInput } from '../../components/common/SearchInput';
import { Select } from '../../components/common/Select';
import { Modal, ConfirmDialog } from '../../components/common/Modal';
import { Drawer } from '../../components/common/Drawer';
import { Badge, getStatusBadgeVariant } from '../../components/common/Badge';
import { ProductTable } from '../../components/tables/ProductTable';
import { ProductForm } from '../../components/forms/ProductForm';
import { PRODUCT_CATEGORIES } from '../../data/mockProducts';
import {
  addProductAsync,
  updateProductAsync,
  deleteProductAsync,
  loadProducts,
} from '../../store/slices/productsSlice';
import { addToast, logAdminActivity } from '../../store/slices/uiSlice';
import { downloadCsv } from '../../utils/csvExport';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';

export default function ProductsPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items: products, loading, mutating, error } = useSelector(
    (state) => state.products
  );

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [detailProduct, setDetailProduct] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) {
      setSearch(q);
      setCurrentPage(1);
    }
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (stockFilter !== 'All' && p.status !== stockFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter, stockFilter]);

  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];
      if (sortBy === 'price' || sortBy === 'stock') {
        valA = Number(valA);
        valB = Number(valB);
      } else if (sortBy === 'createdAt') {
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      } else {
        valA = String(valA || '').toLowerCase();
        valB = String(valB || '').toLowerCase();
      }
      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredProducts, sortBy, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = sortedProducts.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handleSortChange = (colKey) => {
    if (sortBy === colKey) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(colKey);
      setSortDirection(colKey === 'price' ? 'desc' : 'asc');
    }
  };

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('All');
    setStockFilter('All');
    setCurrentPage(1);
    if (searchParams.has('search')) setSearchParams({});
  };

  const handleFormSubmit = async (values) => {
    if (editingProduct) {
      const res = await dispatch(
        updateProductAsync({ id: editingProduct.id, updates: values })
      );
      if (detailProduct?.id === editingProduct.id && res.payload) {
        setDetailProduct(res.payload);
      }
      dispatch(
        logAdminActivity({
          action: `Updated catalog item ${values.name}`,
          target: editingProduct.id,
          category: 'catalog',
        })
      );
      dispatch(
        addToast({
          type: 'success',
          title: 'Product updated',
          message: `${values.name} changes saved.`,
        })
      );
    } else {
      const res = await dispatch(addProductAsync(values));
      dispatch(
        logAdminActivity({
          action: `Added new product ${values.name} (${values.category})`,
          target: res.payload?.id || 'Catalog',
          category: 'catalog',
        })
      );
      dispatch(
        addToast({
          type: 'success',
          title: 'Product added',
          message: `${values.name} is now live in the catalog.`,
        })
      );
    }
    setFormOpen(false);
    setEditingProduct(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await dispatch(deleteProductAsync(deleteTarget.id));
    if (detailProduct?.id === deleteTarget.id) setDetailProduct(null);
    dispatch(
      logAdminActivity({
        action: `Removed product ${deleteTarget.name}`,
        target: deleteTarget.id,
        category: 'catalog',
      })
    );
    dispatch(
      addToast({
        type: 'success',
        title: 'Product deleted',
        message: `${deleteTarget.name} removed from catalog.`,
      })
    );
    setDeleteTarget(null);
  };

  const handleExportCsv = () => {
    downloadCsv('nexus-products.csv', sortedProducts, [
      { key: 'id', label: 'Product ID' },
      { key: 'sku', label: 'SKU' },
      { key: 'name', label: 'Product Name' },
      { key: 'category', label: 'Category' },
      { key: 'brand', label: 'Brand' },
      { key: 'price', label: 'Price ($)' },
      { key: 'stock', label: 'Stock Quantity' },
      { key: 'status', label: 'Status' },
      { key: 'sales', label: 'Total Sales' },
      {
        key: 'createdAt',
        label: 'Created Date',
        accessor: (r) => formatDate(r.createdAt),
      },
    ]);
    dispatch(
      addToast({
        type: 'success',
        title: 'Catalog exported',
        message: `Downloaded ${sortedProducts.length} products as CSV.`,
      })
    );
  };

  const lowStockCount = products.filter((p) => p.status === 'Low Stock').length;
  const outOfStockCount = products.filter((p) => p.status === 'Out of Stock').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Management"
        description="Manage hardware, accessories, and SaaS licenses with live inventory tracking."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              leftIcon={Download}
              onClick={handleExportCsv}
            >
              Export CSV
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={Plus}
              onClick={() => {
                setEditingProduct(null);
                setFormOpen(true);
              }}
            >
              Add Product
            </Button>
          </>
        }
      />

      {/* Inventory Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="surface-card flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary">
            <Package className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs text-text-secondary">Catalog SKUs</p>
            <p className="text-lg font-bold tabular-nums text-text-primary">
              {products.length}
            </p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-warning-soft text-warning">
            <AlertTriangle className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs text-text-secondary">Low Stock Alerts</p>
            <p className="text-lg font-bold tabular-nums text-text-primary">
              {lowStockCount}
            </p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-error-soft text-error">
            <XCircle className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs text-text-secondary">Out of Stock</p>
            <p className="text-lg font-bold tabular-nums text-text-primary">
              {outOfStockCount}
            </p>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setCurrentPage(1);
          }}
          placeholder="Search product name, SKU, brand, or ID..."
          aria-label="Search products"
          className="w-full sm:max-w-xs"
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={['All', ...PRODUCT_CATEGORIES]}
            className="w-36"
          />
          <Select
            aria-label="Filter by stock status"
            value={stockFilter}
            onChange={(e) => {
              setStockFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={['All', 'In Stock', 'Low Stock', 'Out of Stock']}
            className="w-36"
          />
          <Select
            aria-label="Sort products"
            value={`${sortBy}:${sortDirection}`}
            onChange={(e) => {
              const [field, dir] = e.target.value.split(':');
              setSortBy(field);
              setSortDirection(dir);
            }}
            options={[
              { value: 'createdAt:desc', label: 'Newest first' },
              { value: 'price:desc', label: 'Price: High to Low' },
              { value: 'price:asc', label: 'Price: Low to High' },
              { value: 'stock:asc', label: 'Stock: Low to High' },
            ]}
            className="w-44"
          />
        </div>
      </div>

      <ProductTable
        products={paginatedProducts}
        loading={loading}
        error={error}
        onRetry={() => dispatch(loadProducts())}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortChange={handleSortChange}
        onView={setDetailProduct}
        onEdit={(prod) => {
          setEditingProduct(prod);
          setFormOpen(true);
        }}
        onDelete={setDeleteTarget}
        onResetFilters={resetFilters}
        pagination={{
          currentPage: safePage,
          totalPages,
          totalItems: sortedProducts.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {/* Add / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={
          editingProduct ? `Edit Product · ${editingProduct.id}` : 'Add New Product'
        }
        description="Configure pricing, inventory levels, and catalog metadata."
      >
        <ProductForm
          initialData={editingProduct}
          submitting={mutating}
          onSubmit={handleFormSubmit}
          onCancel={() => setFormOpen(false)}
        />
      </Modal>

      {/* Product Detail Drawer */}
      <Drawer
        open={Boolean(detailProduct)}
        onClose={() => setDetailProduct(null)}
        title={detailProduct?.name}
        subtitle={
          detailProduct
            ? `${detailProduct.id} · ${detailProduct.sku} · ${detailProduct.brand}`
            : ''
        }
        footer={
          detailProduct ? (
            <div className="flex items-center justify-between gap-2">
              <Button
                variant="outline"
                size="sm"
                leftIcon={Trash2}
                onClick={() => setDeleteTarget(detailProduct)}
              >
                Delete
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={Pencil}
                onClick={() => {
                  setEditingProduct(detailProduct);
                  setFormOpen(true);
                }}
              >
                Edit Product
              </Button>
            </div>
          ) : null
        }
      >
        {detailProduct ? (
          <div className="space-y-5">
            <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-bg-subtle/50 p-4 flex items-center justify-center">
              <img
                src={detailProduct.image}
                alt={detailProduct.name}
                className="h-44 w-44 rounded-[var(--radius-lg)] object-contain"
              />
            </div>

            <div className="flex items-center justify-between">
              <Badge variant="primary">{detailProduct.category}</Badge>
              <Badge variant={getStatusBadgeVariant(detailProduct.status)} dot>
                {detailProduct.status}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[var(--radius-md)] border border-border p-3">
                <p className="text-[11px] text-text-muted">Unit Price</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-text-primary">
                  {formatCurrency(detailProduct.price)}
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-border p-3">
                <p className="text-[11px] text-text-muted">Available Stock</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-text-primary">
                  {formatNumber(detailProduct.stock)} units
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-border p-3">
                <p className="text-[11px] text-text-muted">Lifetime Sales</p>
                <p className="mt-1 text-base font-semibold tabular-nums text-text-primary">
                  {formatNumber(detailProduct.sales)} units
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-border p-3">
                <p className="text-[11px] text-text-muted">Total Revenue</p>
                <p className="mt-1 text-base font-semibold tabular-nums text-text-primary">
                  {formatCurrency(detailProduct.revenue, { decimals: 0 })}
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold text-text-primary">
                Product Overview
              </h3>
              <p className="text-xs leading-relaxed text-text-secondary">
                {detailProduct.description}
              </p>
            </div>

            <div className="space-y-2 border-t border-border pt-4 text-xs">
              <div className="flex justify-between">
                <span className="text-text-muted">Brand</span>
                <span className="font-medium text-text-primary">
                  {detailProduct.brand}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Customer Rating</span>
                <span className="font-medium text-text-primary">
                  {detailProduct.rating} / 5.0
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Created Date</span>
                <span className="font-medium text-text-primary">
                  {formatDate(detailProduct.createdAt)}
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </Drawer>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title={`Delete ${deleteTarget?.name}?`}
        description="This removes the product SKU from the active catalog."
        confirmLabel="Delete product"
      />
    </div>
  );
}
