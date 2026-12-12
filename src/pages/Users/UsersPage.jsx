import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { UserPlus, Download, Trash2, Users, ShieldCheck, UserX } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { SearchInput } from '../../components/common/SearchInput';
import { Select } from '../../components/common/Select';
import { Modal, ConfirmDialog } from '../../components/common/Modal';
import { UserTable } from '../../components/tables/UserTable';
import { UserForm, USER_ROLES, USER_STATUSES } from '../../components/forms/UserForm';
import {
  addUserAsync,
  updateUserAsync,
  deleteUsersAsync,
  loadUsers,
} from '../../store/slices/usersSlice';
import { addToast, logAdminActivity } from '../../store/slices/uiSlice';
import { downloadCsv } from '../../utils/csvExport';
import { formatDate } from '../../utils/formatters';

export default function UsersPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items: users, loading, mutating, error } = useSelector(
    (state) => state.users
  );

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('registrationDate');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedIds, setSelectedIds] = useState([]);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) {
      setSearch(q);
      setCurrentPage(1);
    }
  }, [searchParams]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'All' && u.role !== roleFilter) return false;
      if (statusFilter !== 'All' && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter, statusFilter]);

  const sortedUsers = useMemo(() => {
    return [...filteredUsers].sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];
      if (sortBy === 'registrationDate') {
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
  }, [filteredUsers, sortBy, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedUsers.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedUsers = sortedUsers.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handleSortChange = (colKey) => {
    if (sortBy === colKey) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(colKey);
      setSortDirection('asc');
    }
  };

  const resetFilters = () => {
    setSearch('');
    setRoleFilter('All');
    setStatusFilter('All');
    setCurrentPage(1);
    if (searchParams.has('search')) {
      setSearchParams({});
    }
  };

  const handleOpenAdd = () => {
    setEditingUser(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (user) => {
    setEditingUser(user);
    setFormModalOpen(true);
  };

  const handleFormSubmit = async (values) => {
    if (editingUser) {
      await dispatch(updateUserAsync({ id: editingUser.id, updates: values }));
      dispatch(
        logAdminActivity({
          action: `Updated user account ${values.fullName} (${values.role})`,
          target: editingUser.id,
          category: 'users',
        })
      );
      dispatch(
        addToast({
          type: 'success',
          title: 'User updated',
          message: `${values.fullName} has been updated.`,
        })
      );
    } else {
      const result = await dispatch(addUserAsync(values));
      const createdId = result.payload?.id || 'New User';
      dispatch(
        logAdminActivity({
          action: `Provisioned new ${values.role} account for ${values.fullName}`,
          target: createdId,
          category: 'users',
        })
      );
      dispatch(
        addToast({
          type: 'success',
          title: 'User created',
          message: `${values.fullName} added to workspace.`,
        })
      );
    }
    setFormModalOpen(false);
    setEditingUser(null);
  };

  const handleConfirmSingleDelete = async () => {
    if (!deleteTarget) return;
    await dispatch(deleteUsersAsync([deleteTarget.id]));
    setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
    dispatch(
      logAdminActivity({
        action: `Removed user account ${deleteTarget.fullName}`,
        target: deleteTarget.id,
        category: 'users',
      })
    );
    dispatch(
      addToast({
        type: 'success',
        title: 'User removed',
        message: `${deleteTarget.fullName} was deleted.`,
      })
    );
    setDeleteTarget(null);
  };

  const handleConfirmBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;
    await dispatch(deleteUsersAsync(selectedIds));
    setSelectedIds([]);
    setBulkDeleteOpen(false);
    dispatch(
      logAdminActivity({
        action: `Bulk removed ${count} user accounts`,
        target: 'Users',
        category: 'users',
      })
    );
    dispatch(
      addToast({
        type: 'success',
        title: 'Bulk delete completed',
        message: `${count} selected users were removed.`,
      })
    );
  };

  const handleExportCsv = () => {
    const rowsToExport =
      selectedIds.length > 0
        ? sortedUsers.filter((u) => selectedIds.includes(u.id))
        : sortedUsers;
    downloadCsv('nexus-users.csv', rowsToExport, [
      { key: 'id', label: 'User ID' },
      { key: 'fullName', label: 'Full Name' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'role', label: 'Role' },
      { key: 'status', label: 'Status' },
      { key: 'location', label: 'Location' },
      {
        key: 'registrationDate',
        label: 'Registration Date',
        accessor: (r) => formatDate(r.registrationDate),
      },
    ]);
    dispatch(
      addToast({
        type: 'success',
        title: 'Users exported',
        message: `Downloaded ${rowsToExport.length} user records as CSV.`,
      })
    );
  };

  const activeCount = users.filter((u) => u.status === 'Active').length;
  const adminCount = users.filter((u) =>
    ['Super Admin', 'Admin', 'Manager'].includes(u.role)
  ).length;
  const suspendedCount = users.filter((u) => u.status === 'Suspended').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Manage workspace team permissions, customer accounts, and access status."
        actions={
          <>
            {selectedIds.length > 0 ? (
              <Button
                variant="danger"
                size="sm"
                leftIcon={Trash2}
                onClick={() => setBulkDeleteOpen(true)}
              >
                Delete ({selectedIds.length})
              </Button>
            ) : null}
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
              leftIcon={UserPlus}
              onClick={handleOpenAdd}
            >
              Add User
            </Button>
          </>
        }
      />

      {/* Summary Bar */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="surface-card flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary">
            <Users className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs text-text-secondary">Total Users</p>
            <p className="text-lg font-bold tabular-nums text-text-primary">
              {users.length}{' '}
              <span className="text-xs font-normal text-success">
                ({activeCount} active)
              </span>
            </p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-info-soft text-info">
            <ShieldCheck className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs text-text-secondary">Privileged Staff</p>
            <p className="text-lg font-bold tabular-nums text-text-primary">
              {adminCount}
            </p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-error-soft text-error">
            <UserX className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs text-text-secondary">Suspended Accounts</p>
            <p className="text-lg font-bold tabular-nums text-text-primary">
              {suspendedCount}
            </p>
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setCurrentPage(1);
          }}
          placeholder="Search by name, email, phone, or ID..."
          aria-label="Search users"
          className="w-full sm:max-w-xs"
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={['All', ...USER_ROLES]}
            className="w-36"
          />
          <Select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={['All', ...USER_STATUSES]}
            className="w-32"
          />
          {search || roleFilter !== 'All' || statusFilter !== 'All' ? (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Clear
            </Button>
          ) : null}
        </div>
      </div>

      <UserTable
        users={paginatedUsers}
        loading={loading}
        error={error}
        onRetry={() => dispatch(loadUsers())}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortChange={handleSortChange}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        onEdit={handleOpenEdit}
        onDelete={setDeleteTarget}
        onResetFilters={resetFilters}
        pagination={{
          currentPage: safePage,
          totalPages,
          totalItems: sortedUsers.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {/* Add / Edit User Modal */}
      <Modal
        open={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingUser ? `Edit User · ${editingUser.id}` : 'Add New User'}
        description={
          editingUser
            ? 'Update user contact metadata, role assignment, or account status.'
            : 'Provision a new team member or customer profile in Nexus Admin.'
        }
      >
        <UserForm
          initialData={editingUser}
          submitting={mutating}
          onSubmit={handleFormSubmit}
          onCancel={() => setFormModalOpen(false)}
        />
      </Modal>

      {/* Single Delete Confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmSingleDelete}
        title={`Delete ${deleteTarget?.fullName}?`}
        description="This permanently removes the user from the active directory in this workspace."
        confirmLabel="Delete user"
      />

      {/* Bulk Delete Confirm */}
      <ConfirmDialog
        open={bulkDeleteOpen}
        onClose={() => setBulkDeleteOpen(false)}
        onConfirm={handleConfirmBulkDelete}
        title={`Delete ${selectedIds.length} selected users?`}
        description="All selected accounts will be permanently removed from the directory."
        confirmLabel={`Delete ${selectedIds.length} users`}
      />
    </div>
  );
}
