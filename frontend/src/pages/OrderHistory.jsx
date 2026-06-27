import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCompanyProfile } from '../companyProfile/useCompanyProfile';
import { useUsers } from '../users/useUsers';
import PageShell from '../components/PageShell';
import ModalDialog from '../components/ModalDialog';
import ReceiptPreview from '../components/ReceiptPreview';
import { CashIcon, CardIcon, SearchIcon } from '../components/Icons';
import { formatCurrency, formatDateTime } from '../utils/format';
import { getOrderById, getOrderHistory, printOrderReceipt, updateOrder } from '../api/client';

const statusOptions = ['All', 'Pending', 'Paid'];
const paymentOptions = ['All', 'Cash', 'Card'];

export default function OrderHistoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const [selectedDate, setSelectedDate] = useState(searchParams.get('date') ?? '');
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get('status') ?? 'All');
  const [selectedPayment, setSelectedPayment] = useState(searchParams.get('payment') ?? 'All');
  const [selectedCashier, setSelectedCashier] = useState(searchParams.get('cashier') ?? '');
  const [errorMessage, setErrorMessage] = useState('');
  const [orderHistory, setOrderHistory] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const { companyProfile } = useCompanyProfile();
  const { users, loading: usersLoading, refreshUsers } = useUsers();

  useEffect(() => {
    refreshUsers().catch(() => undefined);
  }, [refreshUsers]);

  useEffect(() => {
    let active = true;
    getOrderHistory({
      date: selectedDate || undefined,
      status: selectedStatus === 'All' ? undefined : selectedStatus,
      cashier: selectedCashier || undefined,
      payment: selectedPayment === 'All' ? undefined : selectedPayment,
      search: search || undefined,
    })
      .then((data) => {
        if (active) {
          setOrderHistory(data ?? []);
          setErrorMessage('');
        }
      })
      .catch((error) => {
        if (active) {
          setErrorMessage(error instanceof Error ? error.message : 'Failed to load orders');
          setOrderHistory([]);
        }
      });

    return () => {
      active = false;
    };
  }, [search, selectedDate, selectedStatus, selectedPayment, selectedCashier]);

  useEffect(() => {
    const nextParams = new URLSearchParams();
    if (search) nextParams.set('search', search);
    if (selectedDate) nextParams.set('date', selectedDate);
    if (selectedStatus && selectedStatus !== 'All') nextParams.set('status', selectedStatus);
    if (selectedPayment && selectedPayment !== 'All') nextParams.set('payment', selectedPayment);
    if (selectedCashier) nextParams.set('cashier', selectedCashier);
    setSearchParams(nextParams, { replace: true });
  }, [search, selectedDate, selectedStatus, selectedPayment, selectedCashier, setSearchParams]);

  useEffect(() => {
    if (!selectedOrderId) return;
    let active = true;
    getOrderById(selectedOrderId)
      .then((data) => {
        if (active) setSelectedOrder(data ?? null);
      })
      .catch((error) => {
        if (active) {
          setErrorMessage(error instanceof Error ? error.message : 'Failed to load order detail');
        }
      });

    return () => {
      active = false;
    };
  }, [selectedOrderId]);

  async function updateSelectedOrder(patch) {
    if (!selectedOrder) return;
    setIsSaving(true);
    setErrorMessage('');
    try {
      const updated = await updateOrder(selectedOrder.id, {
        status: patch.status ?? selectedOrder.status,
        paymentMethod: patch.paymentMethod ?? selectedOrder.paymentMethod,
      });
      setSelectedOrder(updated ?? selectedOrder);
      if (orderHistory) {
        setOrderHistory(
          orderHistory.map((order) =>
            order.id === selectedOrder.id
              ? {
                  ...order,
                  status: patch.status ?? selectedOrder.status,
                  payment: patch.paymentMethod ?? selectedOrder.paymentMethod,
                }
              : order,
          ),
        );
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to update order');
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePrintReceipt() {
    if (!selectedOrder || isPrinting) return;
    setIsPrinting(true);
    setErrorMessage('');
    try {
      await printOrderReceipt(selectedOrder.id);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to print receipt');
    } finally {
      setIsPrinting(false);
    }
  }

  const cashierOptions = users.filter((user) => user.role !== 'Admin');

  return (
    <PageShell title="Order History" subtitle={`Browse orders · ${(orderHistory ?? []).length} matching`}>
      <div className="flex flex-wrap gap-3">
        <label className="flex min-w-[280px] items-center gap-3 rounded-[14px] border border-[var(--line)] bg-white px-4 py-3">
          <SearchIcon className="h-5 w-5 text-[#a28b6f]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by ID or cashier..."
            className="w-full bg-transparent text-[16px] outline-none placeholder:text-[#9a8a73]"
          />
        </label>
        <input
          type="date"
          value={selectedDate}
          onChange={(event) => setSelectedDate(event.target.value)}
          className="w-[170px] rounded-[14px] border border-[var(--line)] bg-white px-4 py-3 text-[16px] outline-none"
        />
        <select
          value={selectedCashier}
          onChange={(event) => setSelectedCashier(event.target.value)}
          className="w-[170px] rounded-[14px] border border-[var(--line)] bg-white px-4 py-3 text-[16px] outline-none"
        >
          <option value="">All cashiers</option>
          {usersLoading ? <option value="">Loading users…</option> : null}
          {cashierOptions.map((user) => (
            <option key={user.id} value={user.id}>
              {user.fullName}
            </option>
          ))}
        </select>
        <select
          value={selectedPayment}
          onChange={(event) => setSelectedPayment(event.target.value)}
          className="w-[150px] rounded-[14px] border border-[var(--line)] bg-white px-4 py-3 text-[16px] outline-none"
        >
          {paymentOptions.map((option) => (
            <option key={option} value={option}>
              {option === 'All' ? 'All payments' : option}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            setSearch('');
            setSelectedDate('');
            setSelectedStatus('All');
            setSelectedPayment('All');
            setSelectedCashier('');
          }}
          className="rounded-[14px] bg-[#eadfc6] px-4 py-3 text-[16px] font-semibold text-[#9c7f5f]"
        >
          Clear
        </button>
        {statusOptions.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setSelectedStatus(tab)}
            className={`rounded-[14px] border px-5 py-3 text-[16px] font-semibold ${
              selectedStatus === tab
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

      <div className="overflow-hidden rounded-[18px] border border-[var(--line)] bg-white">
        <div className="grid grid-cols-[1.1fr_1.3fr_1fr_0.8fr_0.7fr_0.7fr_0.7fr] gap-4 bg-[#efe4cf] px-6 py-5 text-[14px] font-bold uppercase tracking-[0.18em] text-[#9f8266]">
          <div>Order ID</div>
          <div>Time</div>
          <div>Cashier</div>
          <div>Items</div>
          <div>Total</div>
          <div>Payment</div>
          <div>Status</div>
        </div>

        {orderHistory === null ? (
          <div className="px-6 py-8 text-[16px] text-[var(--muted)]">Loading orders…</div>
        ) : orderHistory.length === 0 ? (
          <div className="px-6 py-8 text-[16px] text-[var(--muted)]">No orders found.</div>
        ) : (
          orderHistory.map((order) => (
            <button
              key={order.id}
              type="button"
              onClick={() => {
                setSelectedOrder(null);
                setSelectedOrderId(order.id);
              }}
              className="grid w-full grid-cols-[1.1fr_1.3fr_1fr_0.8fr_0.7fr_0.7fr_0.7fr] gap-4 border-t border-[var(--line)] px-6 py-6 text-left text-[18px] text-[var(--text-main)] hover:bg-[#fffaf1]"
            >
              <div className="font-semibold">{order.id}</div>
              <div className="font-medium text-[var(--muted)]">{order.time}</div>
              <div>{order.cashier}</div>
              <div className="font-medium">{order.items} items</div>
              <div className="font-semibold">{formatCurrency(order.total)}</div>
              <div>
                <span
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-[16px] font-semibold ${
                    order.payment === 'Cash' ? 'bg-[#fae7bb] text-[#b16d33]' : 'bg-[#d8e2ff] text-[#476ee8]'
                  }`}
                >
                  {order.payment === 'Cash' ? <CashIcon className="h-4 w-4" /> : <CardIcon className="h-4 w-4" />}
                  {order.payment}
                </span>
              </div>
              <div>
                <span
                  className={`inline-flex rounded-full px-3 py-2 text-[16px] font-semibold ${
                    order.status === 'Paid'
                      ? 'bg-[#d6f5e6] text-[#2f8d62]'
                      : 'bg-[#f6e3b7] text-[#a46a1f]'
                  }`}
                >
                  {order.status === 'Paid' ? '✓' : '•'} {order.status}
                </span>
              </div>
            </button>
          ))
        )}
      </div>

      {selectedOrderId ? (
        <ModalDialog
          title={selectedOrder?.id ?? 'Order Detail'}
          subtitle={selectedOrder?.cashierName ? `${selectedOrder.cashierName} · ${formatDateTime(selectedOrder.createdAt)}` : 'Loading order detail'}
          onClose={() => {
            setSelectedOrderId(null);
            setSelectedOrder(null);
          }}
          footer={
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">
                {['Pending', 'Paid'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => updateSelectedOrder({ status })}
                    disabled={isSaving || selectedOrder?.status === status}
                    className={`rounded-[14px] px-4 py-3 text-[15px] font-semibold transition disabled:cursor-not-allowed ${
                      selectedOrder?.status === status
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[#efe4cf] text-[#9f7f5d]'
                    }`}
                  >
                    Mark {status}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {['Cash', 'Card'].map((paymentMethod) => (
                  <button
                    key={paymentMethod}
                    type="button"
                    onClick={() => updateSelectedOrder({ paymentMethod })}
                    disabled={isSaving || selectedOrder?.paymentMethod === paymentMethod}
                    className={`inline-flex items-center gap-2 rounded-[14px] px-4 py-3 text-[15px] font-semibold transition disabled:cursor-not-allowed ${
                      selectedOrder?.paymentMethod === paymentMethod
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[#efe4cf] text-[#9f7f5d]'
                    }`}
                  >
                    {paymentMethod === 'Cash' ? <CashIcon className="h-4 w-4" /> : <CardIcon className="h-4 w-4" />}
                    {paymentMethod}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handlePrintReceipt}
                  disabled={!selectedOrder || isPrinting}
                  className="rounded-[14px] bg-[var(--sidebar)] px-5 py-3 text-[16px] font-semibold text-white disabled:opacity-60"
                >
                  {isPrinting ? 'Printing…' : 'Print Receipt'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrderId(null);
                    setSelectedOrder(null);
                  }}
                  className="rounded-[14px] border border-[var(--line)] bg-white px-5 py-3 text-[16px] font-semibold text-[var(--text-main)]"
                >
                  Close
                </button>
              </div>
            </div>
          }
        >
          {!selectedOrder ? (
            <div className="py-4 text-[16px] text-[var(--muted)]">Loading order detail…</div>
          ) : (
            <div className="space-y-5">
              <div className="grid gap-3 md:grid-cols-3">
                <InfoBox label="Cashier" value={selectedOrder.cashierName} />
                <InfoBox
                  label="Payment"
                  value={
                    <span className="inline-flex items-center gap-2">
                      {selectedOrder.paymentMethod === 'Cash' ? <CashIcon className="h-4 w-4" /> : <CardIcon className="h-4 w-4" />}
                      {selectedOrder.paymentMethod}
                    </span>
                  }
                />
                <InfoBox label="Status" value={selectedOrder.status} />
              </div>

              <ReceiptPreview order={selectedOrder} companyProfile={companyProfile} />

              <div className="grid gap-3 md:grid-cols-3">
                <InfoBox label="Total" value={formatCurrency(selectedOrder.total)} />
                <InfoBox label="Created At" value={formatDateTime(selectedOrder.createdAt)} />
                <InfoBox label="Note" value={selectedOrder.orderNote || '—'} />
              </div>
            </div>
          )}
        </ModalDialog>
      ) : null}
    </PageShell>
  );
}

function InfoBox({ label, value }) {
  return (
    <div className="rounded-[16px] bg-[#f7f2e9] px-4 py-4">
      <div className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#9d7b59]">{label}</div>
      <div className="mt-2 text-[16px] font-semibold text-[var(--text-main)]">{value}</div>
    </div>
  );
}
