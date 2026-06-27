import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MenuGrid from '../components/MenuGrid';
import PaymentModal from '../components/PaymentModal';
import RightPanel from '../components/RightPanel';
import PageShell from '../components/PageShell';
import { useAuth } from '../auth/useAuth';
import { useCompanyProfile } from '../companyProfile/useCompanyProfile';
import { useMenu } from '../menu/useMenu';
import { categoryTabs } from '../data/mockData';
import { SearchIcon } from '../components/Icons';
import { createOrder, getAddOnCatalog, getAddOnRules } from '../api/client';

const fallbackAllowedAddOnGroupsByCategory = {
  Coffee: ['Shot', 'Milk', 'Syrup'],
  Tea: ['Milk', 'Syrup', 'Tea'],
  Juice: [],
  Cake: [],
  Food: ['Topping'],
};

export default function NewOrderPage() {
  const { currentUser } = useAuth();
  const { companyProfile } = useCompanyProfile();
  const { menuItems, loading: menuLoading, refreshMenu } = useMenu();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedAddOnIds, setSelectedAddOnIds] = useState(new Set());
  const [addOnCatalog, setAddOnCatalog] = useState([]);
  const [addOnRules, setAddOnRules] = useState([]);
  const [isLoadingAddOns, setIsLoadingAddOns] = useState(true);
  const [isLoadingAddOnRules, setIsLoadingAddOnRules] = useState(true);
  const [cartItems, setCartItems] = useState([]);
  const [orderNote, setOrderNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentTiming, setPaymentTiming] = useState('Now');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState('');
  const [menuErrorMessage, setMenuErrorMessage] = useState('');

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (item.available === false) {
        return false;
      }
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search, menuItems]);

  const availableAddOnGroupsForSelectedItem = useMemo(() => {
    if (!selectedItem) {
      return [];
    }

    const rule = addOnRules.find((entry) => entry.category === selectedItem.category);
    const allowedGroups = rule?.allowedGroups ?? fallbackAllowedAddOnGroupsByCategory[selectedItem.category] ?? [];
    const grouped = new Map();

    addOnCatalog
      .filter((addOn) => allowedGroups.length === 0 || allowedGroups.includes(addOn.groupName))
      .forEach((addOn) => {
        const groupName = addOn.groupName || 'Other';
        if (!grouped.has(groupName)) {
          grouped.set(groupName, []);
        }
        grouped.get(groupName).push(addOn);
      });

    return Array.from(grouped.entries()).map(([groupName, items]) => ({ groupName, items }));
  }, [addOnCatalog, addOnRules, selectedItem]);

  const availableAddOnsForSelectedItem = useMemo(
    () => availableAddOnGroupsForSelectedItem.flatMap((group) => group.items),
    [availableAddOnGroupsForSelectedItem],
  );

  const modalTotal = useMemo(() => {
    if (!selectedItem) return 0;
    const addOnTotal = availableAddOnsForSelectedItem
      .filter((addOn) => selectedAddOnIds.has(addOn.id))
      .reduce((sum, addOn) => sum + addOn.price, 0);
    return selectedItem.basePrice + addOnTotal;
  }, [availableAddOnsForSelectedItem, selectedAddOnIds, selectedItem]);

  const cartTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cartItems],
  );

  useEffect(() => {
    if (menuItems.length) {
      setMenuErrorMessage('');
    }
  }, [menuItems.length]);

  useEffect(() => {
    let active = true;
    getAddOnCatalog()
      .then((data) => {
        if (active) {
          setAddOnCatalog(data ?? []);
        }
      })
      .catch((error) => {
        if (active) {
          setMenuErrorMessage(error instanceof Error ? error.message : 'Failed to load add-ons');
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingAddOns(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    getAddOnRules()
      .then((data) => {
        if (active) {
          setAddOnRules(data ?? []);
        }
      })
      .catch((error) => {
        if (active) {
          setMenuErrorMessage(error instanceof Error ? error.message : 'Failed to load add-on rules');
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingAddOnRules(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  function openItem(item) {
    setSelectedItem(item);
    setSelectedAddOnIds(new Set());
  }

  function addToCart() {
    if (!selectedItem) return;

    const selectedAddOns = availableAddOnsForSelectedItem.filter((addOn) => selectedAddOnIds.has(addOn.id));
    const unitPrice = selectedItem.basePrice + selectedAddOns.reduce((sum, addOn) => sum + addOn.price, 0);
    const addOnsLabel = selectedAddOns.map((addOn) => addOn.name).join(' · ');
    const key = `${selectedItem.id}-${Array.from(selectedAddOnIds).sort().join('-') || 'base'}`;

    setCartItems((current) => {
      const existing = current.find((item) => item.key === key);
      if (existing) {
        return current.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }

      return [
        ...current,
        {
          key,
          id: selectedItem.id,
          name: selectedItem.name,
          unitPrice,
          quantity: 1,
          addOnsLabel: addOnsLabel || 'No add-ons',
          selectedAddOnIds: Array.from(selectedAddOnIds),
        },
      ];
    });

    setSelectedItem(null);
    setSelectedAddOnIds(new Set());
  }

  async function submitCheckout() {
    if (!cartItems.length || isSubmitting) return;
    if (!currentUser) {
      setCheckoutMessage('Please sign in again');
      return;
    }

    setIsSubmitting(true);
    setCheckoutMessage('');

    try {
      const createdOrder = await createOrder({
        items: cartItems.map((item) => ({
          menuItemId: item.id,
          quantity: item.quantity,
          selectedAddOns: item.selectedAddOnIds ?? [],
        })),
        cashierId: currentUser.id,
        paymentMethod,
        status: paymentTiming === 'Now' ? 'Paid' : 'Pending',
        paymentDetails: {
          abn: companyProfile?.abn ?? '',
          gstRate: 0.1,
        },
        orderNote,
      });

      setCartItems([]);
      setOrderNote('');
      setPaymentMethod('Cash');
      setPaymentTiming('Now');
      setCheckoutMessage(
        paymentTiming === 'Now'
          ? `Order ${createdOrder.id} paid successfully`
          : `Order ${createdOrder.id} saved as pending`,
      );
      await refreshMenu();
      navigate(`/order-history?status=${paymentTiming === 'Now' ? 'Paid' : 'Pending'}`, {
        replace: true,
      });
    } catch (error) {
      setCheckoutMessage(error instanceof Error ? error.message : 'Checkout failed');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <PageShell
      title="New Order"
      action={null}
      subtitle={null}
    >
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_390px]">
        <div className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <label className="flex min-w-0 flex-1 items-center gap-3 rounded-[16px] border border-[var(--line)] bg-white px-4 py-3.5">
              <SearchIcon className="h-5 w-5 text-[#9f8a6d]" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search menu..."
                className="w-full bg-transparent text-[16px] outline-none placeholder:text-[#9c8a74]"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              {categoryTabs.map((tab) => {
                const active = tab === activeCategory;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveCategory(tab)}
                    className={`rounded-[14px] border px-5 py-3 text-[16px] font-semibold transition ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                        : 'border-[var(--line)] bg-white text-[var(--text-main)]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {menuErrorMessage ? (
            <div className="rounded-[16px] border border-[#e8c3c3] bg-[#fff5f5] px-4 py-3 text-[15px] text-[#8f3a3a]">
              {menuErrorMessage}
            </div>
          ) : null}

          {menuLoading ? (
            <div className="rounded-[18px] border border-[var(--line)] bg-white px-6 py-8 text-[16px] text-[var(--muted)]">
              Loading menu…
            </div>
          ) : null}

          <MenuGrid
            items={filteredItems}
            onSelect={openItem}
            selectedIds={new Set(cartItems.map((item) => item.id))}
          />
        </div>

        <RightPanel
          cartItems={cartItems}
          total={cartTotal}
          orderNote={orderNote}
          paymentMethod={paymentMethod}
          paymentTiming={paymentTiming}
          isSubmitting={isSubmitting}
          onOrderNoteChange={setOrderNote}
          onPaymentMethodChange={setPaymentMethod}
          onPaymentTimingChange={setPaymentTiming}
          onIncrement={(key) =>
            setCartItems((current) =>
              current.map((item) => (item.key === key ? { ...item, quantity: item.quantity + 1 } : item)),
            )
          }
          onDecrement={(key) =>
            setCartItems((current) =>
              current
                .map((item) =>
                  item.key === key ? { ...item, quantity: Math.max(1, item.quantity - 1) } : item,
                )
                .filter((item) => item.quantity > 0),
            )
          }
          onRemoveItem={(key) => setCartItems((current) => current.filter((item) => item.key !== key))}
          onClearCart={() => setCartItems([])}
          onCheckout={submitCheckout}
        />
      </div>

      {checkoutMessage ? (
        <div className="mt-4 rounded-[16px] border border-[var(--line)] bg-white px-4 py-3 text-[15px] text-[var(--text-main)]">
          {checkoutMessage}
        </div>
      ) : null}

      <PaymentModal
        item={selectedItem}
        selectedAddOnIds={selectedAddOnIds}
        addOnGroups={availableAddOnGroupsForSelectedItem}
        loading={isLoadingAddOns || isLoadingAddOnRules}
        onToggleAddOn={(id) => {
          setSelectedAddOnIds((current) => {
            const next = new Set(current);
            if (next.has(id)) {
              next.delete(id);
            } else {
              next.add(id);
            }
            return next;
          });
        }}
        onClose={() => setSelectedItem(null)}
        onAddToCart={addToCart}
        total={modalTotal}
      />
    </PageShell>
  );
}
