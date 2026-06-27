import { useEffect, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { canEditCompanyProfile } from '../auth/permissions';
import { useCompanyProfile } from '../companyProfile/useCompanyProfile';
import PageShell from '../components/PageShell';
import { getPrinters, openCashDrawer, printTestReceipt } from '../api/client';

const emptyForm = {
  companyName: '',
  address: '',
  phone: '',
  abn: '',
};

const controlClass =
  'w-full rounded-[16px] border border-[var(--line)] bg-[#fffdf8] px-4 py-3 text-[16px] outline-none transition focus:border-[var(--accent)] focus:bg-white';

export default function SettingsPage() {
  const { currentUser } = useAuth();
  const { companyProfile, loading, updateCompanyProfile } = useCompanyProfile();
  const canEdit = canEditCompanyProfile(currentUser?.role);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [printers, setPrinters] = useState([]);
  const [selectedPrinter, setSelectedPrinter] = useState('');
  const [printerLoading, setPrinterLoading] = useState(true);
  const [printerBusy, setPrinterBusy] = useState('');
  const [printerMessage, setPrinterMessage] = useState('');
  const [printerErrorMessage, setPrinterErrorMessage] = useState('');

  useEffect(() => {
    if (companyProfile) {
      setForm({
        companyName: companyProfile.companyName ?? '',
        address: companyProfile.address ?? '',
        phone: companyProfile.phone ?? '',
        abn: companyProfile.abn ?? '',
      });
    }
  }, [companyProfile]);

  useEffect(() => {
    let active = true;
    loadPrinters(active);
    return () => {
      active = false;
    };
  }, []);

  async function loadPrinters(active = true) {
    setPrinterLoading(true);
    setPrinterErrorMessage('');
    try {
      const data = await getPrinters();
      if (!active) return;
      const nextPrinters = data ?? [];
      const receiptPrinter = nextPrinters.find((printer) => /sp-pos|pos|receipt|thermal|80mm/i.test(printer.name));
      setPrinters(nextPrinters);
      setSelectedPrinter((current) => current || receiptPrinter?.name || '');
    } catch (error) {
      if (active) {
        setPrinterErrorMessage(error instanceof Error ? error.message : 'Failed to load printers');
      }
    } finally {
      if (active) {
        setPrinterLoading(false);
      }
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage('');
    setMessage('');

    try {
      const updated = await updateCompanyProfile({
        companyName: form.companyName.trim(),
        address: form.address.trim(),
        phone: form.phone.trim(),
        abn: form.abn.trim(),
      });
      setForm({
        companyName: updated.companyName ?? '',
        address: updated.address ?? '',
        phone: updated.phone ?? '',
        abn: updated.abn ?? '',
      });
      setMessage('Company profile saved.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to save company profile');
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePrinterAction(action) {
    setPrinterBusy(action);
    setPrinterMessage('');
    setPrinterErrorMessage('');
    try {
      if (action === 'test') {
        await printTestReceipt({ printerName: selectedPrinter });
        setPrinterMessage('Test receipt sent.');
      } else {
        await openCashDrawer({ printerName: selectedPrinter });
        setPrinterMessage('Cash drawer pulse sent.');
      }
    } catch (error) {
      setPrinterErrorMessage(error instanceof Error ? error.message : 'Printer action failed');
    } finally {
      setPrinterBusy('');
    }
  }

  return (
    <PageShell title="Settings" subtitle="Company profile for receipts and printing">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,680px)_minmax(360px,1fr)]">
        {loading && !companyProfile ? (
          <div className="rounded-[18px] border border-[var(--line)] bg-white px-6 py-8 text-[16px] text-[var(--muted)]">
            Loading company profile…
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 rounded-[20px] border border-[var(--line)] bg-white p-6">
          <Field label="Company Name">
              <input
                value={form.companyName}
                onChange={(event) => setForm((current) => ({ ...current, companyName: event.target.value }))}
                className={controlClass}
                placeholder="Maison Café"
                disabled={!canEdit}
              />
            </Field>
          <Field label="Address">
              <textarea
                value={form.address}
                onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))}
                className={`${controlClass} h-28`}
                placeholder="Company address"
                disabled={!canEdit}
              />
            </Field>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Phone">
              <input
                value={form.phone}
                onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                className={controlClass}
                placeholder="+61 2 5555 0198"
                disabled={!canEdit}
              />
            </Field>
            <Field label="ABN">
              <input
                value={form.abn}
                onChange={(event) => setForm((current) => ({ ...current, abn: event.target.value }))}
                className={controlClass}
                placeholder="12 345 678 901"
                disabled={!canEdit}
              />
            </Field>
          </div>

          {errorMessage ? (
            <div className="rounded-[16px] border border-[#e8c3c3] bg-[#fff5f5] px-4 py-3 text-[15px] text-[#8f3a3a]">
              {errorMessage}
            </div>
          ) : null}
          {message ? (
            <div className="rounded-[16px] border border-[#cfe8d2] bg-[#f2fbf3] px-4 py-3 text-[15px] text-[#2f7d42]">
              {message}
            </div>
          ) : null}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSaving || !canEdit}
              className="rounded-[14px] bg-[var(--accent)] px-5 py-3 text-[16px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSaving ? 'Saving…' : canEdit ? 'Save Company Profile' : 'Read only'}
            </button>
          </div>
          </form>
        )}

        <section className="space-y-4 rounded-[20px] border border-[var(--line)] bg-white p-6">
          <div>
            <h2 className="font-serif text-[30px] leading-none text-[var(--text-main)]">Printer</h2>
            <p className="mt-2 text-[15px] text-[var(--muted)]">
              Receipt printer and cash drawer test.
            </p>
          </div>

          <Field label="Windows Printer">
            <select
              value={selectedPrinter}
              onChange={(event) => setSelectedPrinter(event.target.value)}
              className={controlClass}
              disabled={printerLoading || !printers.length}
            >
              <option value="">Select receipt printer</option>
              {printers.length ? (
                printers.map((printer) => (
                  <option key={printer.name} value={printer.name}>
                    {printer.name}{printer.defaultPrinter ? ' (default)' : ''}
                  </option>
                ))
              ) : (
                <option value="">No printers found</option>
              )}
            </select>
          </Field>

          {printerErrorMessage ? (
            <div className="rounded-[16px] border border-[#e8c3c3] bg-[#fff5f5] px-4 py-3 text-[15px] text-[#8f3a3a]">
              {printerErrorMessage}
            </div>
          ) : null}
          {printerMessage ? (
            <div className="rounded-[16px] border border-[#cfe8d2] bg-[#f2fbf3] px-4 py-3 text-[15px] text-[#2f7d42]">
              {printerMessage}
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => loadPrinters(true)}
              disabled={printerLoading}
              className="rounded-[14px] border border-[var(--line)] bg-white px-4 py-3 text-[15px] font-semibold text-[var(--text-main)] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {printerLoading ? 'Loading…' : 'Refresh'}
            </button>
            <button
              type="button"
              onClick={() => handlePrinterAction('test')}
              disabled={!selectedPrinter || Boolean(printerBusy)}
              className="rounded-[14px] bg-[var(--accent)] px-4 py-3 text-[15px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              {printerBusy === 'test' ? 'Sending…' : 'Test Print'}
            </button>
            <button
              type="button"
              onClick={() => handlePrinterAction('drawer')}
              disabled={!selectedPrinter || Boolean(printerBusy)}
              className="rounded-[14px] bg-[#3a2a20] px-4 py-3 text-[15px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              {printerBusy === 'drawer' ? 'Opening…' : 'Open Drawer'}
            </button>
          </div>

          <div className="rounded-[16px] bg-[#f7f2e9] px-4 py-3 text-[14px] leading-6 text-[#7d674f]">
            Connect the cash drawer to the printer drawer port, not directly to the computer.
          </div>
        </section>
      </div>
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
