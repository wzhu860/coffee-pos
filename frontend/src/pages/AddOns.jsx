import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { canManageAddOns } from '../auth/permissions';
import PageShell from '../components/PageShell';
import ModalDialog from '../components/ModalDialog';
import ConfirmDialog from '../components/ConfirmDialog';
import { AddOnTag } from '../components/Tags';
import { EditIcon, PlusIcon, SearchIcon, TrashIcon } from '../components/Icons';
import { formatCurrency } from '../utils/format';
import { createAddOn, deleteAddOn, getAddOnCatalog, getAddOnRules, updateAddOn, updateAddOnRules } from '../api/client';

const emptyForm = {
  name: '',
  groupName: 'Milk',
  customGroupName: '',
  price: '',
};

const controlClass =
  'w-full rounded-[16px] border border-[var(--line)] bg-[#fffdf8] px-4 py-3 text-[16px] outline-none transition focus:border-[var(--accent)] focus:bg-white';

const baseGroupOptions = ['Shot', 'Milk', 'Syrup', 'Tea', 'Topping'];
const categoryOptions = ['Coffee', 'Tea', 'Juice', 'Cake', 'Food'];
const defaultRuleGroupsByCategory = {
  Coffee: ['Shot', 'Milk', 'Syrup'],
  Tea: ['Milk', 'Syrup', 'Tea'],
  Juice: [],
  Cake: [],
  Food: ['Topping'],
};

export default function AddOnsPage() {
  const { currentUser, refreshCurrentUser, signOut } = useAuth();
  const navigate = useNavigate();
  const canManage = canManageAddOns(currentUser?.role);
  const [addOns, setAddOns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [ruleMessage, setRuleMessage] = useState('');
  const [isSavingRules, setIsSavingRules] = useState(false);
  const [search, setSearch] = useState('');
  const [editingAddOn, setEditingAddOn] = useState(null);
  const [pendingDeleteAddOn, setPendingDeleteAddOn] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [addOnRules, setAddOnRules] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([getAddOnCatalog(), getAddOnRules()])
      .then(([addOnData, ruleData]) => {
        if (!active) {
          return;
        }
        setErrorMessage('');
        setAddOns(addOnData ?? []);
        setAddOnRules(ruleData ?? []);
      })
      .catch((error) => {
        if (active) {
          setErrorMessage(error instanceof Error ? error.message : 'Failed to load add-ons');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredAddOns = useMemo(() => {
    return addOns.filter((addOn) => {
      const query = search.trim().toLowerCase();
      if (!query) {
        return true;
      }
      return (
        addOn.name.toLowerCase().includes(query) ||
        addOn.groupName.toLowerCase().includes(query)
      );
    });
  }, [addOns, search]);

  const groupedAddOns = useMemo(() => {
    const groups = new Map();
    filteredAddOns.forEach((addOn) => {
      const groupName = addOn.groupName || 'Other';
      if (!groups.has(groupName)) {
        groups.set(groupName, []);
      }
      groups.get(groupName).push(addOn);
    });
    return Array.from(groups.entries()).map(([groupName, items]) => ({ groupName, items }));
  }, [filteredAddOns]);

  const groupOptions = useMemo(() => {
    const dynamicGroups = new Set(baseGroupOptions);
    addOns.forEach((addOn) => {
      if (addOn.groupName && addOn.groupName.trim()) {
        dynamicGroups.add(addOn.groupName.trim());
      }
    });
    addOnRules.forEach((rule) => {
      (rule.allowedGroups ?? []).forEach((group) => {
        if (group && group.trim()) {
          dynamicGroups.add(group.trim());
        }
      });
    });
    return [...dynamicGroups].sort((left, right) => left.localeCompare(right));
  }, [addOns, addOnRules]);

  const rulesByCategory = useMemo(() => {
    const map = new Map();
    addOnRules.forEach((rule) => {
      map.set(rule.category, rule.allowedGroups ?? []);
    });
    return map;
  }, [addOnRules]);

  const editableRuleList = useMemo(() => {
    return categoryOptions.map((category) => ({
      category,
      allowedGroups: rulesByCategory.get(category) ?? defaultRuleGroupsByCategory[category] ?? [],
    }));
  }, [rulesByCategory]);

  function openCreateModal() {
    setEditingAddOn(null);
    setForm(emptyForm);
    setIsModalOpen(true);
  }

  function openEditModal(addOn) {
    const knownGroup = groupOptions.includes(addOn.groupName);
    setEditingAddOn(addOn);
    setForm({
      name: addOn.name ?? '',
      groupName: knownGroup ? addOn.groupName : 'Other',
      customGroupName: knownGroup ? '' : (addOn.groupName ?? ''),
      price: formatMoneyInput(addOn.price),
    });
    setIsModalOpen(true);
  }

  function closeModal() {
    setEditingAddOn(null);
    setPendingDeleteAddOn(null);
    setForm(emptyForm);
    setIsModalOpen(false);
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
      const normalizedPrice = formatMoneyInput(form.price);
      const normalizedGroupName = form.groupName === 'Other' ? form.customGroupName.trim() : form.groupName.trim();
      const payload = {
        name: form.name.trim(),
        groupName: normalizedGroupName,
        price: Number(normalizedPrice),
      };

      if (!payload.name || !payload.groupName || !normalizedPrice || Number.isNaN(payload.price)) {
        throw new Error('Please fill name, group and price');
      }

      if (editingAddOn) {
        await updateAddOn(editingAddOn.id, payload);
      } else {
        await createAddOn(payload);
      }

      const refreshed = await getAddOnCatalog();
      setAddOns(refreshed ?? []);
      setRuleMessage(editingAddOn ? 'Add-on updated.' : 'Add-on created.');
      closeModal();
    } catch (error) {
      if (error?.status === 401) {
        await handleSessionExpired();
        return;
      }
      setErrorMessage(error instanceof Error ? error.message : 'Failed to save add-on');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(addOn) {
    setIsSaving(true);
    setErrorMessage('');

    try {
      await refreshCurrentUser();
      await deleteAddOn(addOn.id);
      const refreshed = await getAddOnCatalog();
      setAddOns(refreshed ?? []);
      setRuleMessage('Add-on deleted.');
      setPendingDeleteAddOn(null);
    } catch (error) {
      if (error?.status === 401) {
        await handleSessionExpired();
        return;
      }
      setErrorMessage(error instanceof Error ? error.message : 'Failed to delete add-on');
    } finally {
      setIsSaving(false);
    }
  }

  function toggleRuleGroup(category, groupName) {
    setAddOnRules((current) => {
      const next = [...current];
      const index = next.findIndex((rule) => rule.category === category);
      const currentGroups =
        index >= 0 ? [...(next[index].allowedGroups ?? [])] : [...(defaultRuleGroupsByCategory[category] ?? [])];
      const existingIndex = currentGroups.indexOf(groupName);
      if (existingIndex >= 0) {
        currentGroups.splice(existingIndex, 1);
      } else {
        currentGroups.push(groupName);
      }
      const updatedRule = {
        category,
        allowedGroups: currentGroups,
      };
      if (index >= 0) {
        next[index] = updatedRule;
      } else {
        next.push(updatedRule);
      }
      return next;
    });
  }

  async function handleSaveRules() {
    setIsSavingRules(true);
    setRuleMessage('');
    setErrorMessage('');

    try {
      await refreshCurrentUser();
      const payload = categoryOptions.map((category) => ({
        category,
        allowedGroups: (rulesByCategory.get(category) ?? defaultRuleGroupsByCategory[category] ?? []),
      }));
      const updated = await updateAddOnRules(payload);
      setAddOnRules(updated ?? []);
      setRuleMessage('Category rules saved.');
    } catch (error) {
      if (error?.status === 401) {
        await handleSessionExpired();
        return;
      }
      setErrorMessage(error instanceof Error ? error.message : 'Failed to save category rules');
    } finally {
      setIsSavingRules(false);
    }
  }

  return (
    <PageShell
      title="Add-ons"
      subtitle={`${addOns.length} templates available`}
      action={
        canManage ? (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-[14px] bg-[var(--accent)] px-5 py-3 text-[17px] font-semibold text-white"
          >
            <PlusIcon className="h-5 w-5" />
            Add Add-on
          </button>
        ) : null
      }
    >
      <section className="rounded-[20px] border border-[var(--line)] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-[28px] leading-none tracking-[-0.03em] text-[var(--text-main)]">
              Category rules
            </h2>
            <p className="mt-2 text-[15px] text-[var(--muted)]">
              These rules decide which add-on groups appear for each menu category.
            </p>
          </div>
          {canManage ? (
            <button
              type="button"
              onClick={handleSaveRules}
              disabled={isSavingRules}
              className="rounded-[14px] bg-[var(--accent)] px-5 py-3 text-[16px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSavingRules ? 'Saving…' : 'Save rules'}
            </button>
          ) : null}
        </div>

        {ruleMessage ? (
          <div className="mt-4 rounded-[16px] border border-[#cfe8d2] bg-[#f2fbf3] px-4 py-3 text-[15px] text-[#2f7d42]">
            {ruleMessage}
          </div>
        ) : null}

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {editableRuleList.map((rule) => (
            <div key={rule.category} className="rounded-[18px] border border-[var(--line)] bg-[#fffdf8] p-4">
              <div className="flex items-center justify-between gap-3">
                <AddOnTag>{rule.category}</AddOnTag>
                <span className="text-[14px] text-[var(--muted)]">
                  {rule.allowedGroups.length ? `${rule.allowedGroups.length} groups` : 'No groups'}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {groupOptions.map((group) => {
                  const checked = rule.allowedGroups.includes(group);
                  return (
                    <button
                      key={`${rule.category}-${group}`}
                      type="button"
                      onClick={() => canManage && toggleRuleGroup(rule.category, group)}
                      disabled={!canManage}
                      className={`rounded-full border px-3 py-2 text-[14px] font-semibold transition disabled:cursor-not-allowed ${
                        checked
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                          : 'border-[var(--line)] bg-white text-[var(--text-main)]'
                      }`}
                    >
                      {group}
                    </button>
                  );
                })}
              </div>
              {rule.allowedGroups.length === 0 ? (
                <p className="mt-3 text-[14px] text-[var(--muted)]">No add-on groups enabled.</p>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <div className="h-2" />

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex min-w-[240px] items-center gap-3 rounded-[14px] border border-[var(--line)] bg-white px-4 py-3">
          <SearchIcon className="h-5 w-5 text-[#a38a6d]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search add-ons..."
            className="w-full bg-transparent text-[16px] outline-none placeholder:text-[#9d8b76]"
          />
        </label>
      </div>

      {errorMessage ? (
        <div className="rounded-[16px] border border-[#e8c3c3] bg-[#fff5f5] px-4 py-3 text-[15px] text-[#8f3a3a]">
          {errorMessage}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-[18px] border border-[var(--line)] bg-white px-6 py-8 text-[16px] text-[var(--muted)]">
          Loading add-ons…
        </div>
      ) : groupedAddOns.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {groupedAddOns.map((group) => (
            <section key={group.groupName} className="rounded-[18px] border border-[var(--line)] bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <AddOnTag>{group.groupName}</AddOnTag>
                <span className="text-[14px] font-medium text-[var(--muted)]">{group.items.length} items</span>
              </div>
              <div className="mt-4 space-y-3">
                {group.items.map((addOn) => (
                  <div
                    key={addOn.id}
                    className="flex items-start justify-between gap-3 rounded-[16px] border border-[var(--line)] bg-[#fffdf8] px-4 py-3"
                  >
                    <div>
                      <div className="text-[18px] font-semibold text-[var(--text-main)]">{addOn.name}</div>
                      <div className="mt-1 text-[14px] text-[var(--muted)]">{addOn.groupName}</div>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="pt-1 text-[18px] font-semibold text-[var(--accent)]">
                        {formatCurrency(addOn.price)}
                      </div>
                      {canManage ? (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditModal(addOn)}
                            className="rounded-xl bg-[#efe4cf] p-2.5 text-[#8d6e4d]"
                          >
                            <EditIcon className="h-5 w-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteAddOn(addOn)}
                            className="rounded-xl bg-[#f5e0d3] p-2.5 text-[#dd7b6a]"
                          >
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        </>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="rounded-[18px] border border-[var(--line)] bg-white px-6 py-8 text-[16px] text-[var(--muted)]">
          No add-on templates found.
        </div>
      )}

      {isModalOpen && canManage ? (
        <ModalDialog
          title={editingAddOn ? 'Edit Add-on' : 'Add Add-on'}
          subtitle="Shared catalog used by menu items and receipts"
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
                form="add-on-form"
                disabled={isSaving}
                className="rounded-[14px] bg-[var(--accent)] px-5 py-3 text-[16px] font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSaving ? 'Saving…' : 'Save'}
              </button>
            </div>
          }
        >
          <form id="add-on-form" onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <Field label="Name">
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                className={controlClass}
                placeholder="Oat Milk"
              />
            </Field>
            <Field label="Group">
              <select
                value={form.groupName}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    groupName: event.target.value,
                    customGroupName: event.target.value === 'Other' ? current.customGroupName : '',
                  }))
                }
                className={controlClass}
              >
                <option value="Other">Other</option>
                {groupOptions.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
              {form.groupName === 'Other' ? (
                <input
                  value={form.customGroupName}
                  onChange={(event) => setForm((current) => ({ ...current, customGroupName: event.target.value }))}
                  className={`${controlClass} mt-3`}
                  placeholder="Custom group name"
                />
              ) : null}
            </Field>
            <div className="md:col-span-2">
              <Field label="Price">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
                  onBlur={() =>
                    setForm((current) => ({
                      ...current,
                      price: formatMoneyInput(current.price),
                    }))
                  }
                  className={controlClass}
                  placeholder="6.00"
                />
              </Field>
            </div>
          </form>
        </ModalDialog>
      ) : null}

      {pendingDeleteAddOn ? (
        <ConfirmDialog
          title="Delete Add-on?"
          subtitle={pendingDeleteAddOn.name}
          message="This will remove the add-on everywhere it is used in menu items."
          confirmLabel="Delete"
          onCancel={() => setPendingDeleteAddOn(null)}
          onConfirm={() => handleDelete(pendingDeleteAddOn)}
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
