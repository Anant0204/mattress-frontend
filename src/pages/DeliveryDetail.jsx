import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  MapPin,
  Phone,
  Truck,
  CreditCard,
  Calendar,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate, DELIVERY_STATUSES, PAYMENT_METHODS } from '../utils/format';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import { PageTransition } from '../components/ui/PageTransition';

export default function DeliveryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orders, updateDeliveryStatus, recordOrderPayment, settings } = useApp();
  const { addToast } = useToast();
  const currency = settings?.currency || 'USD';

  const order = orders.find((o) => o.id === id);
  const [payOpen, setPayOpen] = useState(false);
  const [payMethod, setPayMethod] = useState('Cash');

  if (!order) {
    return (
      <PageTransition>
        <EmptyState
          icon={Truck}
          title="Delivery not found"
          action={
            <button onClick={() => navigate('/deliveries')} className="btn-primary">
              Back to Deliveries
            </button>
          }
        />
      </PageTransition>
    );
  }

  const balance = Math.max(0, order.totalAmount - order.advancePaid);
  const stepIdx = DELIVERY_STATUSES.indexOf(order.deliveryStatus);

  const handleConfirmDelivered = () => {
    updateDeliveryStatus(order.id, 'Delivered');
    addToast(`Delivery confirmed for ${order.customerName}!`, 'success', 'Delivered');
  };

  const handleCollectBalance = (e) => {
    e.preventDefault();
    recordOrderPayment(order.id, balance, payMethod, 'Final balance collected on delivery');
    setPayOpen(false);
    addToast(`Final balance of ${formatCurrency(balance, currency)} collected.`, 'success', 'Balance Settled');
  };

  return (
    <PageTransition className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/deliveries')}
            className="rounded-[10px] border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-[#172B4D]">Delivery · {order.id}</h2>
              <Badge dot>{order.deliveryStatus}</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Customer: {order.customerName}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/orders/${order.id}`} className="btn-outline">
            View Full Order
          </Link>
          {order.deliveryStatus !== 'Delivered' && (
            <button type="button" onClick={handleConfirmDelivered} className="btn-primary">
              <Check className="h-4 w-4" /> Confirm Delivered
            </button>
          )}
        </div>
      </div>

      {/* Delivery Progress Steps */}
      <div className="card p-6">
        <h3 className="text-sm font-bold text-[#172B4D] mb-5">Delivery Progress</h3>
        <div className="flex items-center justify-between relative max-w-2xl">
          <div className="absolute left-4 right-4 top-4 h-0.5 bg-slate-200" />
          <div
            className="absolute left-4 top-4 h-0.5 bg-[#2563EB] transition-all duration-300"
            style={{ width: `${(Math.max(0, stepIdx) / (DELIVERY_STATUSES.length - 1)) * 90}%` }}
          />
          {DELIVERY_STATUSES.map((st, idx) => {
            const done = idx < stepIdx;
            const current = idx === stepIdx;
            return (
              <button
                key={st}
                type="button"
                onClick={() => {
                  updateDeliveryStatus(order.id, st);
                  addToast(`Delivery status updated to "${st}".`, 'success');
                }}
                className="relative z-10 flex flex-col items-center gap-2 text-center"
              >
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-all ${
                    done
                      ? 'bg-[#16A34A] border-[#16A34A] text-white'
                      : current
                      ? 'bg-[#2563EB] border-[#2563EB] text-white ring-4 ring-blue-100'
                      : 'bg-white border-slate-200 text-slate-400'
                  }`}
                >
                  {done ? <Check className="h-4 w-4" /> : idx + 1}
                </div>
                <span className={`text-[11px] font-semibold ${current ? 'text-[#2563EB]' : done ? 'text-[#172B4D]' : 'text-slate-400'}`}>
                  {st}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="card p-5 space-y-4 lg:col-span-2">
          <h3 className="text-sm font-bold text-[#172B4D]">Items for Delivery</h3>
          <div className="divide-y divide-slate-100">
            {order.items.map((it, idx) => (
              <div key={idx} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{it.name}</p>
                  <p className="text-xs text-slate-500">{it.variation}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-[#172B4D]">
                  Qty: {it.quantity}
                </span>
              </div>
            ))}
          </div>
          {order.notes && (
            <div className="rounded-[10px] bg-blue-50/60 border border-blue-100 p-3.5 text-xs text-slate-700">
              <strong className="text-[#172B4D]">Driver Note:</strong> {order.notes}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="card p-5 space-y-3 text-sm">
            <h3 className="font-bold text-[#172B4D]">Destination</h3>
            <p className="font-semibold text-slate-900">{order.customerName}</p>
            <p className="flex items-center gap-2 text-xs text-slate-600">
              <Phone className="h-3.5 w-3.5 text-slate-400" /> {order.phone}
            </p>
            <p className="flex items-start gap-2 text-xs text-slate-600">
              <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" /> {order.address}
            </p>
            <p className="flex items-center gap-2 text-xs text-slate-600">
              <Calendar className="h-3.5 w-3.5 text-slate-400" /> Scheduled: {formatDate(order.expectedCustomerDelivery)}
            </p>
          </div>

          <div className="card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#2563EB]" />
              <h3 className="text-sm font-bold text-[#172B4D]">Payment Balance</h3>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Total Order</span>
                <span className="font-semibold">{formatCurrency(order.totalAmount, currency)}</span>
              </div>
              <div className="flex justify-between text-[#16A34A]">
                <span>Advance Paid</span>
                <span className="font-semibold">{formatCurrency(order.advancePaid, currency)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2 text-sm font-bold">
                <span>Remaining Due</span>
                <span className={balance > 0 ? 'text-amber-600' : 'text-[#16A34A]'}>
                  {formatCurrency(balance, currency)}
                </span>
              </div>
            </div>
            {balance > 0 && (
              <button type="button" onClick={() => setPayOpen(true)} className="btn-secondary w-full text-xs">
                Collect Remaining Balance
              </button>
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={payOpen}
        onClose={() => setPayOpen(false)}
        title="Collect Remaining Balance"
        subtitle={`Amount due: ${formatCurrency(balance, currency)}`}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setPayOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" form="collect-bal-form" className="btn-secondary">
              Confirm Collection
            </button>
          </>
        }
      >
        <form id="collect-bal-form" onSubmit={handleCollectBalance} className="space-y-4">
          <div>
            <label className="label-text">Payment Method</label>
            <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} className="input-field">
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>
    </PageTransition>
  );
}
