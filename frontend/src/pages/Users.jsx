import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { canManageUsers } from '../auth/permissions';
import { useUsers } from '../users/useUsers';
import PageShell from '../components/PageShell';
import ModalDialog from '../components/ModalDialog';
import ConfirmDialog from '../components/ConfirmDialog';
import { EditIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { createUser, deleteUser, updateUser } from '../api/client';

const emptyForm = {
  fullName: '',
  username: '',
  password: '',
  role: 'Cashier',
  active: true,
};

const controlClass =
  'w-full rounded-[16px] border border-[var(--line)] bg-[#fffdf8] px-4 py-3 text-[16px] outline-none transition focus:border-[var(--accent)] focus:bg-white';

export default function UsersPage() {
  const { currentUser, refreshCurrentUser } = useAuth();
  const { users, loading, refreshUsers } = useUsers();
  const canManage = canManageUsers(currentUser?.role);
  const [errorMessage, setErrorMessage] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [pendingDeleteUser, setPendingDeleteUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  const counts = useMemo(() => {
    const activeCount = users.filter((user) => user.active).length;
    return {
      total: users.length,
      active: activeCount,
    };
  }, [users]);

  function openCreateModal() {
    setEditingUser(null);
    setForm(emptyForm);
    setIsModalOpen(true);
  }

  function openEditModal(user) {
    setEditingUser(user);
    setForm({
      fullName: user.fullName ?? '',
      username: user.username ?? '',
      password: '',
      role: user.role ?? 'Cashier',
      active: user.active ?? true,
    });
    setIsModalOpen(true);
  }

  function closeModal() {
    setEditingUser(null);
    setForm(emptyForm);
    setIsModalOpen(false);
  }

  function closeDeleteModal() {
    setPendingDeleteUser(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage('');

    try {
      const payload = {
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        role: form.role,
        active: form.active,
      };

      if (!payload.fullName || !payload.username || !payload.role) {
        throw new Error('Please fill full name, username, and role');
      }

      if (!editingUser && !form.password.trim()) {
        throw new Error('Password is required for new users');
      }

      if (form.password.trim()) {
        payload.password = form.password;
      }

      if (editingUser) {
        await updateUser(editingUser.id, payload);
      } else {
        await createUser(payload);
      }

      if (editingUser?.id === currentUser?.id) {
        await refreshCurrentUser();
      }

      await refreshUsers();
      closeModal();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to save user');
    } finally {
      setIsSaving(false);
    }
  }

  async function confirmDelete(user) {
    if (isOwner(user)) return;
    setIsSaving(true);
    setErrorMessage('');

    try {
      await deleteUser(user.id);
      await refreshUsers();
      setPendingDeleteUser(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to delete user');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <PageShell
      title="Users"
      subtitle={`${counts.total} accounts · ${counts.active} active`}
      action={
        canManage ? (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-[14px] bg-[var(--accent)] px-5 py-3 text-[17px] font-semibold text-white"
          >
            <PlusIcon className="h-5 w-5" />
            Add User
          </button>
        ) : null
      }
    >
      {errorMessage ? (
        <div className="rounded-[16px] border border-[#e8c3c3] bg-[#fff5f5] px-4 py-3 text-[15px] text-[#8f3a3a]">
          {errorMessage}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-[18px] border border-[var(--line)] bg-white px-6 py-8 text-[16px] text-[var(--muted)]">
          Loading users…
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {users.map((user) => (
            <article key={user.id} className="rounded-[18px] border border-[var(--line)] bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent)] font-serif text-[22px] font-bold text-white">
                  {user.initials ?? initialsFromName(user.fullName)}
                </div>
                {canManage && !isOwner(user) ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(user)}
                      className="rounded-xl bg-[#efe4cf] p-2.5 text-[#8d6e4d]"
                    >
                      <EditIcon className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDeleteUser(user)}
                      className="rounded-xl bg-[#f5e0d3] p-2.5 text-[#dd7b6a]"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                ) : canManage ? (
                  <button
                    type="button"
                    onClick={() => openEditModal(user)}
                    className="rounded-xl bg-[#efe4cf] p-2.5 text-[#8d6e4d]"
                  >
                    <EditIcon className="h-5 w-5" />
                  </button>
                ) : null}
              </div>

              <div className="mt-6 text-[22px] font-semibold text-[var(--text-main)]">{user.fullName}</div>
              <div className="mt-2 text-[16px] font-medium text-[#a1886f]">{user.username}</div>

              <div className="mt-6 flex items-center justify-between">
                <Badge tone={user.role === 'Admin' ? 'danger' : user.role === 'Manager' ? 'warning' : 'success'}>
                  {user.role}
                </Badge>
                <Badge tone={user.active ? 'success' : 'danger'}>{user.active ? 'Active' : 'Inactive'}</Badge>
              </div>
            </article>
          ))}
        </div>
      )}

      {isModalOpen && canManage ? (
        <ModalDialog
          title={editingUser ? 'Edit User' : 'Add User'}
          subtitle="Save to the backend and refresh the list"
          onClose={closeModal}
          footer={
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-[14px] border border-[var(--line)] bg-white px-5 py-3 text-[16px] font-semibold text-[var(--text-main)] transition hover:bg-[#faf6ef]"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="user-form"
                disabled={isSaving}
                className="rounded-[14px] bg-[var(--accent)] px-5 py-3 text-[16px] font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSaving ? 'Saving…' : 'Save'}
              </button>
            </div>
          }
        >
          <form id="user-form" onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <Field label="Full Name">
              <input
                value={form.fullName}
                onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))}
                className={controlClass}
              />
            </Field>
            <Field label="Username">
              <input
                value={form.username}
                onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
                placeholder="@cashier1"
                className={controlClass}
              />
            </Field>
            <Field label={editingUser ? 'Password (optional)' : 'Password'}>
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                className={controlClass}
              />
            </Field>
            <Field label="Role">
              <select
                value={form.role}
                onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
                className={controlClass}
              >
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Cashier">Cashier</option>
              </select>
            </Field>
            <div className="md:col-span-2">
              <Field label="Active">
                <label className="flex h-[52px] items-center gap-3 rounded-[16px] border border-[var(--line)] bg-[#fffdf8] px-4 transition focus-within:border-[var(--accent)] focus-within:bg-white">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(event) => setForm((current) => ({ ...current, active: event.target.checked }))}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span className="text-[15px] text-[var(--text-main)]">User account is active</span>
                </label>
              </Field>
            </div>
          </form>
        </ModalDialog>
      ) : null}

      {pendingDeleteUser ? (
        <ConfirmDialog
          title="Delete User?"
          subtitle={pendingDeleteUser.fullName}
          message="This will remove the user from the system."
          confirmLabel="Delete"
          onCancel={closeDeleteModal}
          onConfirm={() => confirmDelete(pendingDeleteUser)}
          loading={isSaving}
        />
      ) : null}
    </PageShell>
  );
}

function Badge({ tone, children }) {
  const styles = {
    danger: 'bg-[#f9d9dd] text-[#c83c43]',
    warning: 'bg-[#fdecbf] text-[#cc7f1d]',
    success: 'bg-[#dcf7e8] text-[#2f8d62]',
  };

  return <span className={`rounded-full px-4 py-2 text-[16px] font-semibold ${styles[tone]}`}>{children}</span>;
}

function Field({ label, children }) {
  return (
    <label className="block">
      <div className="mb-2 text-[14px] font-semibold uppercase tracking-[0.18em] text-[#9d7b59]">
        {label}
      </div>
      {children}
    </label>
  );
}

function initialsFromName(fullName) {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

function isOwner(user) {
  return user.owner ?? user.role === 'Admin';
}
