import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Eye,
  Trash2,
  Filter,
  ClipboardList,
  Wallet,
  CheckCircle2,
  Clock,
  AlertTriangle,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import {
  formatCurrency,
  formatDate,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  getTodayISO,
} from '../utils/format';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import { PageTransition } from '../components/ui/PageTransition';

function createEmptyItem(products) {
  const first = products[0];
  return first
    ? {
        productId: first.id,
        name: first.name,
        variation: first.variation,
        quantity: 1,
        unitPrice: first.sellingPrice,
      }
    : { productId: '', name: '', variation: '', quantity: 1, unitPrice: 0 };
}

export default function CustomerOrders() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { orders, products, addOrder, deleteOrder, settings } = useApp();
  const { addToast } = useToast();
  const currency = settings?.currency || 'USD';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);

  // New order form state
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    address: '',
    expectedCustomerDelivery: getTodayISO(),
    expectedSupplierDelivery: getTodayISO(),
    advanceAmount: '',
    paymentMethod: 'Card',
    notes: '',
    items: [],
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openNewOrderModal();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams]);

  const openNewOrderModal = () => {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const supDate = new Date();
    supDate.setDate(supDate.getDate() + 4);
    setForm({
      customerName: '',
      phone: '',
      email: '',
      address: '',
      expectedSupplierDelivery: supDate.toISOString().split('T')[0],
      expectedCustomerDelivery: nextWeek.toISOString().split('T')[0],
      advanceAmount: '',
      paymentMethod: 'Card',
      notes: '',
      items: [createEmptyItem(products)],
    });
    setErrors({});
    setModalOpen(true);
  };

  const orderTotal = useMemo(
    () =>
      form.items.reduce(
        (sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0),
        0
      ),
    [form.items]
  );

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchQ =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || o.status === statusFilter;
      const balance = o.totalAmount - o.advancePaid;
      const matchPay =
        paymentFilter === 'All' ||
        (paymentFilter === 'Balance Due' && balance > 0) ||
        (paymentFilter === 'Paid' && balance <= 0);
      return matchQ && matchStatus && matchPay;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const summary = useMemo(() => {
    const totalVal = orders.reduce((s, o) => s + o.totalAmount, 0);
    const collected = orders.reduce((s, o) => s + o.advancePaid, 0);
    const pending = orders.filter((o) => !['Completed', 'Fully Paid'].includes(o.status)).length;
    return { totalVal, collected, remaining: Math.max(0, totalVal - collected), pending };
  }, [orders]);

  const handleItemChange = (idx, field, val) => {
    setForm((prev) => {
      const nextItems = [...prev.items];
      if (field === 'productId') {
        const prod = products.find((p) => p.id === val);
        if (prod) {
          nextItems[idx] = {
            ...nextItems[idx],
            productId: prod.id,
            name: prod.name,
            variation: prod.variation,
            unitPrice: prod.sellingPrice,
          };
        }
      } else {
        nextItems[idx] = { ...nextItems[idx], [field]: val };
      }
      return { ...prev, items: nextItems };
    });
  };

  const handleCreateOrder = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.customerName.trim()) errs.customerName = 'Customer name is required';
    if (!form.phone.trim()) errs.phone = 'Phone number is required';
    if (!form.address.trim()) errs.address = 'Delivery address is required';
    if (form.items.length === 0 || form.items.some((i) => !i.productId || Number(i.quantity) <= 0)) {
      errs.items = 'Add at least one valid product with quantity > 0';
    }
    const adv = Number(form.advanceAmount) || 0;
    if (adv < 0 || adv > orderTotal) {
      errs.advanceAmount = 'Advance must be between 0 and total amount';
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    addOrder({
      ...form,
      totalAmount: orderTotal,
      advanceAmount: adv,
      items: form.items.map((it) => ({
        ...it,
        quantity: Number(it.quantity) || 1,
        unitPrice: Number(it.unitPrice) || 0,
      })),
    });

    setModalOpen(false);
    addToast(`Customer order created for ${form.customerName}.`, 'success', 'Order Created');
  };

  return (
    <PageTransition className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#172B4D]">Customer Orders</h2>
          <p className="text-sm text-slate-500">
            Manage advance bookings, supplier allocations, deliveries & final balances (80% of store revenue).
          </p>
        </div>
        <button type="button" onClick={openNewOrderModal} className="btn-primary self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          New Customer Order
        </button>
      </div>

      {/* Mini Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-navy-50 text-[#172B4D]">
            <ClipboardList className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Value</p>
            <p className="text-lg font-bold text-[#172B4D]">{formatCurrency(summary.totalVal, currency)}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-emerald-50 text-[#16A34A]">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Collected</p>
            <p className="text-lg font-bold text-[#16A34A]">{formatCurrency(summary.collected, currency)}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-amber-50 text-[#F59E0B]">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Remaining</p>
            <p className="text-lg font-bold text-amber-600">{formatCurrency(summary.remaining, currency)}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-blue-50 text-[#2563EB]">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Active Orders</p>
            <p className="text-lg font-bold text-[#172B4D]">{summary.pending}</p>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="card p-4 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, customer name, or phone..."
            className="input-field pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Filter className="h-3.5 w-3.5" />
            <span>Status:</span>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field !w-auto min-w-[165px]"
          >
            <option value="All">All Statuses</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="input-field !w-auto min-w-[140px]"
          >
            <option value="All">All Payments</option>
            <option value="Balance Due">Balance Due</option>
            <option value="Paid">Fully Paid</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="card overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ClipboardList}
              title="No matching customer orders"
              description="Try clearing your search or filters, or create a new customer order."
              action={
                <button type="button" onClick={openNewOrderModal} className="btn-primary">
                  <Plus className="h-4 w-4" /> Create Order
                </button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px]">
              <thead>
                <tr>
                  <th className="table-th">Order ID</th>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Products</th>
                  <th className="table-th">Total</th>
                  <th className="table-th">Advance Paid</th>
                  <th className="table-th">Balance</th>
                  <th className="table-th">Expected Delivery</th>
                  <th className="table-th">Status</th>
                  <th className="table-th text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const balance = Math.max(0, order.totalAmount - order.advancePaid);
                  return (
                    <tr
                      key={order.id}
                      onClick={() => navigate(`/orders/${order.id}`)}
                      className="cursor-pointer transition-colors hover:bg-blue-50/35"
                    >
                      <td className="table-td font-mono text-xs font-bold text-[#2563EB]">{order.id}</td>
                      <td className="table-td">
                        <p className="font-semibold text-slate-900">{order.customerName}</p>
                        <p className="text-[11px] text-slate-500">{order.phone}</p>
                      </td>
                      <td className="table-td">
                        <p className="text-xs font-medium text-slate-800 max-w-[200px] truncate">
                          {order.items[0]?.name}
                        </p>
                        {order.items.length > 1 && (
                          <p className="text-[11px] text-slate-400">
                            +{order.items.length - 1} more item{order.items.length > 2 ? 's' : ''}
                          </p>
                        )}
                      </td>
                      <td className="table-td font-semibold text-[#172B4D]">
                        {formatCurrency(order.totalAmount, currency)}
                      </td>
                      <td className="table-td font-medium text-[#16A34A]">
                        {formatCurrency(order.advancePaid, currency)}
                      </td>
                      <td className="table-td">
                        {balance > 0 ? (
                          <span className="font-semibold text-amber-600">
                            {formatCurrency(balance, currency)}
                          </span>
                        ) : (
                          <Badge variant="success">Paid</Badge>
                        )}
                      </td>
                      <td className="table-td text-xs text-slate-600">
                        {formatDate(order.expectedCustomerDelivery)}
                      </td>
                      <td className="table-td">
                        <Badge dot>{order.status}</Badge>
                      </td>
                      <td
                        className="table-td text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => navigate(`/orders/${order.id}`)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-[#2563EB]"
                            title="View details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setOrderToDelete(order)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-[#DC2626]"
                            title="Delete order"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New Customer Order Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Customer Order"
        subtitle="Record customer details, product selection, advance payment and expected delivery."
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" form="new-order-form" className="btn-primary">
              Create Order ({formatCurrency(orderTotal, currency)})
            </button>
          </>
        }
      >
        <form id="new-order-form" onSubmit={handleCreateOrder} className="space-y-5">
          {/* Customer Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Customer Name *</label>
              <input
                type="text"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                placeholder="e.g., Sarah Jenkins"
                className="input-field"
              />
              {errors.customerName && <p className="mt-1 text-xs text-[#DC2626]">{errors.customerName}</p>}
            </div>
            <div>
              <label className="label-text">Phone Number *</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 (555) 123-4567"
                className="input-field"
              />
              {errors.phone && <p className="mt-1 text-xs text-[#DC2626]">{errors.phone}</p>}
            </div>
            <div>
              <label className="label-text">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="customer@example.com"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Expected Delivery Date</label>
              <input
                type="date"
                value={form.expectedCustomerDelivery}
                onChange={(e) => setForm({ ...form, expectedCustomerDelivery: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label-text">Delivery Address *</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Street address, apartment, city, postal code"
                className="input-field"
              />
              {errors.address && <p className="mt-1 text-xs text-[#DC2626]">{errors.address}</p>}
            </div>
          </div>

          {/* Product Items */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="label-text !mb-0">Products & Sizes *</label>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    items: [...prev.items, createEmptyItem(products)],
                  }))
                }
                className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" /> Add Item
              </button>
            </div>
            <div className="space-y-2.5">
              {form.items.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2.5 rounded-[10px] border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-12 sm:items-end"
                >
                  <div className="sm:col-span-5">
                    <label className="text-[10px] font-semibold uppercase text-slate-500">Product</label>
                    <select
                      value={item.productId}
                      onChange={(e) => handleItemChange(idx, 'productId', e.target.value)}
                      className="input-field mt-1 text-xs"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="text-[10px] font-semibold uppercase text-slate-500">Variation / Size</label>
                    <input
                      type="text"
                      value={item.variation}
                      onChange={(e) => handleItemChange(idx, 'variation', e.target.value)}
                      className="input-field mt-1 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:col-span-3">
                    <div>
                      <label className="text-[10px] font-semibold uppercase text-slate-500">Qty</label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                        className="input-field mt-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold uppercase text-slate-500">Price</label>
                      <input
                        type="number"
                        min="0"
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                        className="input-field mt-1 text-xs"
                      />
                    </div>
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
            {errors.items && <p className="mt-1 text-xs text-[#DC2626]">{errors.items}</p>}
          </div>

          {/* Payment Summary */}
          <div className="grid grid-cols-1 gap-4 rounded-[12px] border border-slate-200 bg-blue-50/40 p-4 sm:grid-cols-3">
            <div>
              <label className="label-text">Advance Payment</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.advanceAmount}
                onChange={(e) => setForm({ ...form, advanceAmount: e.target.value })}
                placeholder="0.00"
                className="input-field"
              />
              {errors.advanceAmount && <p className="mt-1 text-xs text-[#DC2626]">{errors.advanceAmount}</p>}
            </div>
            <div>
              <label className="label-text">Payment Method</label>
              <select
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                className="input-field"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col justify-center sm:text-right">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Order Total / Balance</p>
              <p className="text-lg font-bold text-[#172B4D]">{formatCurrency(orderTotal, currency)}</p>
              <p className="text-xs font-medium text-amber-600">
                Remaining: {formatCurrency(Math.max(0, orderTotal - (Number(form.advanceAmount) || 0)), currency)}
              </p>
            </div>
          </div>

          <div>
            <label className="label-text">Notes & Delivery Instructions</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Special delivery instructions, floor access, old mattress removal..."
              className="input-field resize-none"
            />
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(orderToDelete)}
        onClose={() => setOrderToDelete(null)}
        title="Confirm Delete"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setOrderToDelete(null)}
              className="btn-outline"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (!orderToDelete) return;
                deleteOrder(orderToDelete.id);
                addToast(`Order ${orderToDelete.id} deleted.`, 'info', 'Order Removed');
                setOrderToDelete(null);
              }}
              className="btn-danger"
            >
              <Trash2 className="h-4 w-4" /> Delete Order
            </button>
          </>
        }
      >
        {orderToDelete && (
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-[#DC2626]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-slate-700 leading-relaxed">
                Are you sure you want to delete order{' '}
                <span className="font-bold text-[#172B4D]">{orderToDelete.id}</span> for{' '}
                <span className="font-semibold text-[#172B4D]">{orderToDelete.customerName}</span>?
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Total: {formatCurrency(orderToDelete.totalAmount, currency)} · This order will be
                removed from your orders list.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}
