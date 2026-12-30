import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CreditCard,
  Plus,
  Truck,
  CheckCircle2,
  ClipboardList,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  ORDER_STATUSES,
  PAYMENT_METHODS,
} from '../utils/format';
import Badge from '../components/ui/Badge';
import OrderTimeline from '../components/ui/OrderTimeline';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import { PageTransition } from '../components/ui/PageTransition';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orders, updateOrderStatus, recordOrderPayment, settings } = useApp();
  const { addToast } = useToast();
  const currency = settings?.currency || 'USD';

  const order = orders.find((o) => o.id === id);

  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('Card');
  const [payNote, setPayNote] = useState('');

  if (!order) {
    return (
      <PageTransition>
        <EmptyState
          icon={ClipboardList}
          title="Order not found"
          description={`We couldn't find customer order "${id}".`}
          action={
            <button onClick={() => navigate('/orders')} className="btn-primary">
              Back to Orders
            </button>
          }
        />
      </PageTransition>
    );
  }

  const balance = Math.max(0, order.totalAmount - order.advancePaid);

  const handleOpenPay = () => {
    setPayAmount(String(balance > 0 ? balance : 0));
    setPayMethod('Card');
    setPayNote('');
    setPayModalOpen(true);
  };

  const handleRecordPayment = (e) => {
    e.preventDefault();
    const amt = Number(payAmount) || 0;
    if (amt <= 0 || amt > balance) {
      addToast(`Enter an amount between $0.01 and ${formatCurrency(balance, currency)}.`, 'error', 'Invalid Amount');
      return;
    }
    recordOrderPayment(order.id, amt, payMethod, payNote);
    setPayModalOpen(false);
    addToast(`Payment of ${formatCurrency(amt, currency)} recorded for ${order.id}.`, 'success', 'Payment Recorded');
  };

  const handleStatusChange = (nextStatus) => {
    updateOrderStatus(order.id, nextStatus);
    addToast(`Order status updated to "${nextStatus}".`, 'success', 'Status Updated');
  };

  return (
    <PageTransition className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/orders')}
            className="rounded-[10px] border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold tracking-tight text-[#172B4D]">{order.id}</h2>
              <Badge dot>{order.status}</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Ordered on {formatDate(order.orderDate)} · Customer: {order.customerName}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={order.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="input-field !w-auto min-w-[180px] font-medium"
          >
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <Link to={`/deliveries/${order.id}`} className="btn-outline">
            <Truck className="h-4 w-4" /> Delivery View
          </Link>
          {balance > 0 && (
            <button type="button" onClick={handleOpenPay} className="btn-secondary">
              <Plus className="h-4 w-4" /> Record Payment
            </button>
          )}
        </div>
      </div>

      {/* Visual Progress Timeline */}
      <div className="card p-5 sm:p-6">
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#172B4D]">Order Workflow Timeline</h3>
            <p className="text-xs text-slate-500">
              End-to-end tracking from booking & advance through supplier receiving, delivery and final settlement.
            </p>
          </div>
          {order.status === 'Completed' && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
              <CheckCircle2 className="h-4 w-4" /> Completed & Settled
            </span>
          )}
        </div>
        <OrderTimeline status={order.status} />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Left: Items & Payment History */}
        <div className="space-y-5 xl:col-span-2">
          {/* Ordered Products */}
          <div className="card overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="text-sm font-bold text-[#172B4D]">Ordered Products</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px]">
                <thead>
                  <tr>
                    <th className="table-th">Product</th>
                    <th className="table-th">Size / Variation</th>
                    <th className="table-th text-center">Qty</th>
                    <th className="table-th text-right">Unit Price</th>
                    <th className="table-th text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="table-td font-semibold text-slate-900">{item.name}</td>
                      <td className="table-td text-xs text-slate-500">{item.variation}</td>
                      <td className="table-td text-center font-medium">{item.quantity}</td>
                      <td className="table-td text-right">{formatCurrency(item.unitPrice, currency)}</td>
                      <td className="table-td text-right font-semibold text-[#172B4D]">
                        {formatCurrency(item.quantity * item.unitPrice, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 flex flex-col gap-1.5 sm:items-end">
              <div className="flex w-full sm:w-64 justify-between text-xs text-slate-600">
                <span>Order Total</span>
                <span className="font-bold text-[#172B4D]">{formatCurrency(order.totalAmount, currency)}</span>
              </div>
              <div className="flex w-full sm:w-64 justify-between text-xs text-[#16A34A]">
                <span>Advance / Paid</span>
                <span className="font-semibold">{formatCurrency(order.advancePaid, currency)}</span>
              </div>
              <div className="flex w-full sm:w-64 justify-between border-t border-slate-200 pt-1.5 text-sm">
                <span className="font-semibold text-slate-800">Remaining Balance</span>
                <span className={`font-bold ${balance > 0 ? 'text-amber-600' : 'text-[#16A34A]'}`}>
                  {formatCurrency(balance, currency)}
                </span>
              </div>
            </div>
          </div>

          {/* Payment History */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-[#2563EB]" />
                <h3 className="text-sm font-bold text-[#172B4D]">Payment History</h3>
              </div>
              {balance > 0 && (
                <button onClick={handleOpenPay} className="text-xs font-semibold text-[#2563EB] hover:underline">
                  + Record Balance Payment
                </button>
              )}
            </div>
            {order.payments.length === 0 ? (
              <p className="rounded-[10px] border border-dashed border-slate-200 bg-slate-50 py-6 text-center text-xs text-slate-500">
                No payments recorded yet. Click "Record Payment" to log the customer advance.
              </p>
            ) : (
              <div className="space-y-2.5">
                {order.payments.map((pay) => (
                  <div
                    key={pay.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-slate-100 bg-slate-50/70 p-3.5"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#172B4D]">{pay.id}</span>
                        <Badge variant="success">{pay.type}</Badge>
                        <span className="text-xs font-medium text-slate-600">{pay.method}</span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {formatDateTime(pay.date)} {pay.note ? `· ${pay.note}` : ''}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-[#16A34A]">+{formatCurrency(pay.amount, currency)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Customer & Delivery Info */}
        <div className="space-y-5">
          <div className="card p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#172B4D]">Customer Information</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-base font-bold text-slate-900">{order.customerName}</p>
              </div>
              <div className="flex items-center gap-2.5 text-slate-600">
                <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                <span>{order.phone}</span>
              </div>
              {order.email && (
                <div className="flex items-center gap-2.5 text-slate-600">
                  <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                  <span className="truncate">{order.email}</span>
                </div>
              )}
              <div className="flex items-start gap-2.5 text-slate-600">
                <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{order.address}</span>
              </div>
            </div>
          </div>

          <div className="card p-5 space-y-3.5">
            <h3 className="text-sm font-bold text-[#172B4D]">Delivery Schedule</h3>
            <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2.5">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" /> Expected Supplier ETA
              </span>
              <span className="font-semibold text-slate-800">
                {formatDate(order.expectedSupplierDelivery)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2.5">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5" /> Customer Delivery
              </span>
              <span className="font-semibold text-[#172B4D]">
                {formatDate(order.expectedCustomerDelivery)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Delivery Status</span>
              <Badge dot>{order.deliveryStatus}</Badge>
            </div>
            {order.notes && (
              <div className="rounded-[10px] bg-amber-50/70 border border-amber-100 p-3 text-xs text-amber-900 mt-2">
                <p className="font-semibold mb-0.5">Order Notes</p>
                <p>{order.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Record Payment Modal */}
      <Modal
        isOpen={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        title="Record Order Payment"
        subtitle={`Remaining balance for ${order.id}: ${formatCurrency(balance, currency)}`}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setPayModalOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" form="record-payment-form" className="btn-secondary">
              Save Payment
            </button>
          </>
        }
      >
        <form id="record-payment-form" onSubmit={handleRecordPayment} className="space-y-4">
          <div>
            <label className="label-text">Payment Amount *</label>
            <input
              type="number"
              min="0.01"
              max={balance}
              step="0.01"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="label-text">Payment Method</label>
            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value)}
              className="input-field"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Reference Note</label>
            <input
              type="text"
              value={payNote}
              onChange={(e) => setPayNote(e.target.value)}
              placeholder="e.g., Balance paid on delivery"
              className="input-field"
            />
          </div>
        </form>
      </Modal>
    </PageTransition>
  );
}
