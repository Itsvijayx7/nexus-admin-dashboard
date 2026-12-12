import { Pencil, Trash2 } from 'lucide-react';
import { DataTable } from '../common/DataTable';
import { Avatar } from '../common/Avatar';
import { Badge, getStatusBadgeVariant } from '../common/Badge';
import { formatDate } from '../../utils/formatters';

export function UserTable({
  users,
  loading,
  error,
  onRetry,
  sortBy,
  sortDirection,
  onSortChange,
  selectedIds,
  onSelectionChange,
  onEdit,
  onDelete,
  pagination,
  onResetFilters,
}) {
  const columns = [
    {
      key: 'fullName',
      label: 'User',
      sortable: true,
      render: (user) => (
        <div className="flex items-center gap-3">
          <Avatar src={user.avatar} name={user.fullName} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium text-text-primary">
              {user.fullName}
            </p>
            <p className="truncate font-mono text-[11px] text-text-muted">
              {user.id}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Contact',
      sortable: true,
      render: (user) => (
        <div className="min-w-0">
          <p className="truncate text-xs text-text-primary">{user.email}</p>
          <p className="truncate text-[11px] text-text-muted tabular-nums">
            {user.phone}
          </p>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (user) => (
        <Badge variant={getStatusBadgeVariant(user.role)}>{user.role}</Badge>
      ),
    },
    {
      key: 'registrationDate',
      label: 'Registered',
      sortable: true,
      render: (user) => (
        <span className="whitespace-nowrap text-xs text-text-secondary tabular-nums">
          {formatDate(user.registrationDate)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (user) => (
        <Badge variant={getStatusBadgeVariant(user.status)} dot>
          {user.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (user) => (
        <div
          className="inline-flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onEdit(user)}
            aria-label={`Edit ${user.fullName}`}
            className="rounded-[var(--radius-sm)] p-1.5 text-text-secondary transition-colors hover:bg-bg-subtle hover:text-primary cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(user)}
            aria-label={`Delete ${user.fullName}`}
            className="rounded-[var(--radius-sm)] p-1.5 text-text-secondary transition-colors hover:bg-error-soft hover:text-error cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={users}
      loading={loading}
      error={error}
      onRetry={onRetry}
      sortBy={sortBy}
      sortDirection={sortDirection}
      onSortChange={onSortChange}
      selectable
      selectedIds={selectedIds}
      onSelectionChange={onSelectionChange}
      pagination={pagination}
      emptyTitle="No users match your filters"
      emptyDescription="Try clearing the search term or resetting the role and status filters."
      emptyActionLabel="Reset filters"
      onEmptyAction={onResetFilters}
    />
  );
}
