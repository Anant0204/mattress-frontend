import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  ScanBarcode,
  FileSpreadsheet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate, PO_STATUSES, getTodayISO } from '../utils/format';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { PageTransition } from '../components/ui/PageTransition';

export default function Purchases() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { purchaseOrders, suppliers, products, addPurchaseOrder, updatePOStatus, settings } = useApp();
  const { addToast } = useToast();
  const currency = settings?.currency || 'USD';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    supplierId: '',
    expectedDelivery: getTodayISO(),
    status: 'Sent',
    notes: '',
    items: [],
  });

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openNewPO();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams]);

  const openNewPO = () => {
    const firstSup = suppliers[0];
    const firstProd = products[0];
    const eta = new Date();
    eta.setDate(eta.getDate() + (firstSup?.leadTimeDays || 7));
    setForm({
      supplierId: firstSup?.id || '',
      expectedDelivery: eta.toISOString().split('T')[0],
      status: 'Sent',
      notes: '',
      items: firstProd
        ? [
            {
              productId: firstProd.id,
              name: firstProd.name,
              sku: firstProd.sku,
              barcode: firstProd.barcode,
              orderedQty: 5,
              unitCost: firstProd.purchasePrice,
            },
          ]
        : [],
    });
    setModalOpen(true);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return purchaseOrders.filter((po) => {
      const matchQ =
        !q || po.id.toLowerCase().includes(q) || po.supplierName.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || po.status === statusFilter;
      return matchQ && matchStatus;
    });
  }, [purchaseOrders, search, statusFilter]);

  const poTotal = useMemo(
    () =>
      form.items.reduce(
        (sum, it) => sum + (Number(it.orderedQty) || 0) * (Number(it.unitCost) || 0),
        0
      ),
    [form.items]
  );

  const handleItemChange = (idx, field, val) => {
    setForm((prev) => {
      const next = [...prev.items];
      if (field === 'productId') {
        const prod = products.find((p) => p.id === val);
        if (prod) {
          next[idx] = {
            ...next[idx],
            productId: prod.id,
            name: prod.name,
            sku: prod.sku,
            barcode: prod.barcode,
            unitCost: prod.purchasePrice,
          };
        }
      } else {
        next[idx] = { ...next[idx], [field]: val };
      }
      return { ...prev, items: next };
    });
  };

  const handleCreatePO = (e) => {
    e.preventDefault();
    if (!form.supplierId || form.items.length === 0) {
      addToast('Select a supplier and add at least one product.', 'error', 'Incomplete PO');
      return;
    }
    addPurchaseOrder(form);
    setModalOpen(false);
    addToast('Purchase order created successfully.', 'success', 'PO Created');
  };

  return (
    <PageTransition className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#172B4D]">Purchase Orders</h2>
          <p className="text-sm text-slate-500">
            Track ordered, received and pending quantities from bedding suppliers.
          </p>
        </div>
        <button type="button" onClick={openNewPO} className="btn-primary self-start sm:self-auto">
          <Plus className="h-4 w-4" /> Create Purchase Order
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by PO number or supplier..."
            className="input-field pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field !w-auto min-w-[170px]"
        >
          <option value="All">All Statuses</option>
          {PO_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* PO Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr>
                <th className="table-th">PO Number</th>
                <th className="table-th">Supplier</th>
                <th className="table-th text-center">Ordered</th>
                <th className="table-th text-center">Received</th>
                <th className="table-th text-center">Pending</th>
                <th className="table-th text-right">Total Cost</th>
                <th className="table-th">Expected ETA</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((po) => {
                const ordered = po.items.reduce((s, i) => s + i.orderedQty, 0);
                const received = po.items.reduce((s, i) => s + i.receivedQty, 0);
                const pending = Math.max(0, ordered - received);
                return (
                  <tr key={po.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="table-td font-mono text-xs font-bold text-[#2563EB]">{po.id}</td>
                    <td className="table-td">
                      <p className="font-semibold text-[#172B4D]">{po.supplierName}</p>
                      <p className="text-[11px] text-slate-500">
                        {po.items.length} line item{po.items.length > 1 ? 's' : ''}
                      </p>
                    </td>
                    <td className="table-td text-center font-semibold text-slate-800">{ordered}</td>
                    <td className="table-td text-center font-semibold text-[#16A34A]">{received}</td>
                    <td className="table-td text-center">
                      <span className={pending > 0 ? 'font-semibold text-amber-600' : 'text-slate-400'}>
                        {pending}
                      </span>
                    </td>
                    <td className="table-td text-right font-bold text-[#172B4D]">
                      {formatCurrency(po.totalAmount, currency)}
                    </td>
                    <td className="table-td text-xs text-slate-600">{formatDate(po.expectedDelivery)}</td>
                    <td className="table-td">
                      <select
                        value={po.status}
                        onChange={(e) => {
                          updatePOStatus(po.id, e.target.value);
                          addToast(`${po.id} status updated to ${e.target.value}.`, 'success');
                        }}
                        className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 focus:border-[#2563EB] focus:outline-none"
                      >
                        {PO_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="table-td text-right">
                      {pending > 0 ? (
                        <button
                          type="button"
                          onClick={() => navigate(`/receiving?po=${po.id}`)}
                          className="btn-outline !px-2.5 !py-1.5 text-xs"
                        >
                          <ScanBarcode className="h-3.5 w-3.5 text-[#2563EB]" /> Receive
                        </button>
                      ) : (
                        <Badge variant="success">Complete</Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create PO Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Purchase Order"
        subtitle="Order replacement stock or customer-allocated bedding items from suppliers."
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" form="create-po-form" className="btn-primary">
              Save Purchase Order ({formatCurrency(poTotal, currency)})
            </button>
          </>
        }
      >
        <form id="create-po-form" onSubmit={handleCreatePO} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">Supplier *</label>
              <select
                value={form.supplierId}
                onChange={(e) => setForm({ ...form, supplierId: e.target.value })}
                className="input-field"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Expected Delivery</label>
              <input
                type="date"
                value={form.expectedDelivery}
                onChange={(e) => setForm({ ...form, expectedDelivery: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Initial Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="input-field"
              >
                <option value="Draft">Draft</option>
                <option value="Sent">Sent</option>
              </select>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="label-text !mb-0">Order Items</label>
              <button
                type="button"
                onClick={() => {
                  const p = products[0];
                  if (!p) return;
                  setForm((prev) => ({
                    ...prev,
                    items: [
                      ...prev.items,
                      {
                        productId: p.id,
                        name: p.name,
                        sku: p.sku,
                        barcode: p.barcode,
                        orderedQty: 5,
                        unitCost: p.purchasePrice,
                      },
                    ],
                  }));
                }}
                className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" /> Add Line
              </button>
            </div>
            <div className="space-y-2">
              {form.items.map((it, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 rounded-[10px] border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-12 sm:items-end"
                >
                  <div className="sm:col-span-6">
                    <label className="text-[10px] font-semibold uppercase text-slate-500">Product</label>
                    <select
                      value={it.productId}
                      onChange={(e) => handleItemChange(idx, 'productId', e.target.value)}
                      className="input-field mt-1 text-xs"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.sku})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[10px] font-semibold uppercase text-slate-500">Qty</label>
                    <input
                      type="number"
                      min="1"
                      value={it.orderedQty}
                      onChange={(e) => handleItemChange(idx, 'orderedQty', e.target.value)}
                      className="input-field mt-1 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="text-[10px] font-semibold uppercase text-slate-500">Unit Cost</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={it.unitCost}
                      onChange={(e) => handleItemChange(idx, 'unitCost', e.target.value)}
                      className="input-field mt-1 text-xs"
                    />
                  </div>
                  <div className="flex justify-end sm:col-span-1">
                    {form.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            items: prev.items.filter((_, i) => i !== idx),
                          }))
                        }
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-[#DC2626]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="label-text">Supplier Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Delivery dock instructions or reference customer orders..."
              className="input-field resize-none"
            />
          </div>
        </form>
      </Modal>
    </PageTransition>
  );
}
