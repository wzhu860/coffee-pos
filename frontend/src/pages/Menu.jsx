import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { canManageMenu } from '../auth/permissions';
import PageShell from '../components/PageShell';
import ModalDialog from '../components/ModalDialog';
import ConfirmDialog from '../components/ConfirmDialog';
import { AvailabilityTag } from '../components/Tags';
import {
  CakeIcon,
  CoffeeMarkIcon,
  EditIcon,
  FoodIcon,
  JuiceIcon,
  MenuIcon,
  PlusIcon,
  SearchIcon,
  TeaIcon,
  TrashIcon,
} from '../components/Icons';
import { formatCurrency } from '../utils/format';
import { categoryTabs } from '../data/mockData';
import { createMenuItem, deleteMenuItem, updateMenuItem } from '../api/client';
import { useMenu } from '../menu/useMenu';

const categoryIcons = {
  Coffee: CoffeeMarkIcon,
  Tea: TeaIcon,
  Juice: JuiceIcon,
  Cake: CakeIcon,
  Food: FoodIcon,
};

const emptyForm = {
  name: '',
  category: 'Coffee',
  basePrice: '',
  description: '',
  available: true,
};

const controlClass =
  'w-full rounded-[16px] border border-[var(--line)] bg-[#fffdf8] px-4 py-3 text-[16px] outline-none transition focus:border-[var(--accent)] focus:bg-white';
const moneyInputClass = controlClass;

export default function MenuPage() {
  const { currentUser, refreshCurrentUser, signOut } = useAuth();
  const navigate = useNavigate();
  const { menuItems, loading, refreshMenu } = useMenu();
  const canManage = canManageMenu(currentUser?.role);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [pendingDeleteItem, setPendingDeleteItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  const filteredMenuItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [menuItems, search, selectedCategory]);

  const counts = useMemo(() => {
    const availableCount = menuItems.filter((item) => item.available).length;
    return {
      total: menuItems.length,
      available: availableCount,
    };
  }, [menuItems]);

  function openCreateModal() {
    setEditingItem(null);
    setForm(emptyForm);
    setIsModalOpen(true);
  }

  function openEditModal(item) {
    setEditingItem(item);
    setForm({
      name: item.name ?? '',
      category: item.category ?? 'Coffee',
      basePrice: formatMoneyInput(item.basePrice),
      description: item.description ?? '',
      available: item.available ?? true,
    });
    setIsModalOpen(true);
  }

  function closeModal() {
      setEditingItem(null);
      setForm(emptyForm);
      setIsModalOpen(false);
  }

  function closeDeleteModal() {
    setPendingDeleteItem(null);
  }

  async function handleSessionExpired() {
    setErrorMessage('Session expired. Please sign in again.');
    try {
      await signOut();
    } catch {
      // Ignore logout failures when the backend session is already gone.
    } finally {
      navigate('/login', { replace: true });
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage('');

    try {
      await refreshCurrentUser();
      const normalizedBasePrice = formatMoneyInput(form.basePrice);
      const payload = {
        name: form.name.trim(),
        category: form.category,
        basePrice: Number(normalizedBasePrice),
        description: form.description.trim(),
        available: form.available,
      };

      if (!payload.name || !payload.category || !normalizedBasePrice || Number.isNaN(payload.basePrice)) {
        throw new Error('Please fill name, category, and price');
      }

      if (editingItem) {
        await updateMenuItem(editingItem.id, payload);
      } else {
        await createMenuItem(payload);
      }

      await refreshMenu();
      closeModal();
    } catch (error) {
      if (error?.status === 401) {
        await handleSessionExpired();
        return;
      }
      setErrorMessage(error instanceof Error ? error.message : 'Failed to save menu item');
    } finally {
      setIsSaving(false);
    }
  }

  async function confirmDelete(item) {
    setIsSaving(true);
    setErrorMessage('');

    try {
      await refreshCurrentUser();
      await deleteMenuItem(item.id);
      await refreshMenu();
      setPendingDeleteItem(null);
    } catch (error) {
      if (error?.status === 401) {
        await handleSessionExpired();
        return;
      }
      if (error?.status === 409) {
        await updateMenuItem(item.id, {
          name: item.name,
          category: item.category,
          basePrice: item.basePrice,
          description: item.description,
          addOns: item.addOns ?? [],
          available: false,
        });
        await refreshMenu();
        setPendingDeleteItem(null);
        setErrorMessage('');
        return;
      }
      setErrorMessage(error instanceof Error ? error.message : 'Failed to archive menu item');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <PageShell
      title="Menu"
      subtitle={`${counts.total} items · ${counts.available} available`}
      action={
        canManage ? (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-[14px] bg-[var(--accent)] px-5 py-3 text-[17px] font-semibold text-white"
          >
            <PlusIcon className="h-5 w-5" />
            Add Item
          </button>
        ) : null
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex min-w-[240px] items-center gap-3 rounded-[14px] border border-[var(--line)] bg-white px-4 py-3">
          <SearchIcon className="h-5 w-5 text-[#a38a6d]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search..."
            className="w-full bg-transparent text-[16px] outline-none placeholder:text-[#9d8b76]"
          />
        </label>
        {categoryTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setSelectedCategory(tab)}
            className={`rounded-[14px] border px-5 py-3 text-[16px] font-semibold ${
              tab === selectedCategory
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--line)] bg-white text-[var(--text-main)]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {errorMessage ? (
        <div className="rounded-[16px] border border-[#e8c3c3] bg-[#fff5f5] px-4 py-3 text-[15px] text-[#8f3a3a]">
          {errorMessage}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-[18px] border border-[var(--line)] bg-white px-6 py-8 text-[16px] text-[var(--muted)]">
          Loading menu…
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredMenuItems.map((item) => {
            const Icon = categoryIcons[item.category] ?? MenuIcon;
            return (
              <article
                key={item.id}
                className="rounded-[18px] border border-[var(--line)] bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,0.03)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#eadfc6] px-3 py-1 text-[15px] font-semibold text-[#a07d57]">
                    <Icon className="h-4 w-4" />
                    {item.category}
                  </span>
                  {canManage ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="rounded-xl bg-[#efe4cf] p-2.5 text-[#8d6e4d]"
                      >
                        <EditIcon className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteItem(item)}
                        className="rounded-xl bg-[#f5e0d3] p-2.5 text-[#dd7b6a]"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  ) : null}
                </div>

                <h3 className="mt-6 text-[22px] font-semibold text-[var(--text-main)]">{item.name}</h3>
                <p className="mt-2 text-[16px] text-[var(--muted)]">{item.description}</p>

                <div className="mt-6 flex items-end justify-between">
                  <div className="text-[22px] font-semibold text-[var(--accent)]">
                    {formatCurrency(item.basePrice)}
                  </div>
                  <AvailabilityTag tone={item.available ? 'success' : 'danger'}>
                    {item.available ? 'Available' : 'Unavailable'}
                  </AvailabilityTag>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {isModalOpen && canManage ? (
        <ModalDialog
          title={editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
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
                form="menu-form"
                disabled={isSaving}
                className="rounded-[14px] bg-[var(--accent)] px-5 py-3 text-[16px] font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSaving ? 'Saving…' : 'Save'}
              </button>
            </div>
          }
        >
          <form id="menu-form" onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <Field label="Name">
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                className={controlClass}
              />
            </Field>
            <Field label="Category">
              <select
                value={form.category}
                onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
                className={controlClass}
              >
                {categoryTabs.filter((tab) => tab !== 'All').map((tab) => (
                  <option key={tab} value={tab}>
                    {tab}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Base Price">
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.basePrice}
                onChange={(event) => setForm((current) => ({ ...current, basePrice: event.target.value }))}
                onBlur={() =>
                  setForm((current) => ({
                    ...current,
                    basePrice: formatMoneyInput(current.basePrice),
                  }))
                }
                className={controlClass}
              />
            </Field>
            <Field label="Available">
              <label className="flex h-[52px] items-center gap-3 rounded-[16px] border border-[var(--line)] bg-[#fffdf8] px-4 transition focus-within:border-[var(--accent)] focus-within:bg-white">
                <input
                  type="checkbox"
                  checked={form.available}
                  onChange={(event) => setForm((current) => ({ ...current, available: event.target.checked }))}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span className="text-[15px] text-[var(--text-main)]">Item is available for ordering</span>
              </label>
            </Field>
            <div className="md:col-span-2">
              <Field label="Description">
                <textarea
                  value={form.description}
                  onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                  className={`${controlClass} h-24`}
                />
              </Field>
            </div>
          </form>
        </ModalDialog>
      ) : null}

      {pendingDeleteItem ? (
        <ConfirmDialog
          title="Archive Menu Item?"
          subtitle={pendingDeleteItem.name}
          message="This will mark the item unavailable for ordering."
          confirmLabel="Archive"
          onCancel={closeDeleteModal}
          onConfirm={() => confirmDelete(pendingDeleteItem)}
          loading={isSaving}
        />
      ) : null}
    </PageShell>
  );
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

function formatMoneyInput(value) {
  if (value === '' || value == null) {
    return '';
  }
  const numeric = Number(value);
  if (Number.isNaN(numeric)) {
    return '';
  }
  return numeric.toFixed(2);
}
