import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Eye, CheckCircle2, Truck, Clock, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate, DELIVERY_STATUSES } from '../utils/format';
import Badge from '../components/ui/Badge';
import { PageTransition } from '../components/ui/PageTransition';

export default function Deliveries() {
  const navigate = useNavigate();
  const { orders, updateDeliveryStatus, settings } = useApp();
  const { addToast } = useToast();
  const currency = settings?.currency || 'USD';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchQ =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.address.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || o.deliveryStatus === statusFilter;
      return matchQ && matchStatus;
    });
  }, [orders, search, statusFilter]);

  const counts = useMemo(
    () => ({
      waiting: orders.filter((o) => o.deliveryStatus === 'Waiting').length,
      ready: orders.filter((o) => o.deliveryStatus === 'Ready for Delivery').length,
      out: orders.filter((o) => o.deliveryStatus === 'Out for Delivery').length,
      delivered: orders.filter((o) => o.deliveryStatus === 'Delivered').length,
    }),
    [orders]
  );

  return (
    <PageTransition className="space-y-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-[#172B4D]">Deliveries</h2>
        <p className="text-sm text-slate-500">
          Schedule customer dispatches, confirm deliveries & monitor remaining balances to collect on arrival.
        </p>
      </div>

      {/* Status Summary Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-amber-50 text-[#F59E0B]">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase text-slate-500">Waiting</p>
            <p className="text-lg font-bold text-[#172B4D]">{counts.waiting}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-sky-50 text-sky-600">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase text-slate-500">Ready</p>
            <p className="text-lg font-bold text-[#172B4D]">{counts.ready}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-blue-50 text-[#2563EB]">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase text-slate-500">Out for Delivery</p>
            <p className="text-lg font-bold text-[#2563EB]">{counts.out}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-emerald-50 text-[#16A34A]">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase text-slate-500">Delivered</p>
            <p className="text-lg font-bold text-[#16A34A]">{counts.delivered}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, customer or delivery address..."
            className="input-field pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field !w-auto min-w-[175px]"
        >
          <option value="All">All Statuses</option>
          {DELIVERY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px]">
            <thead>
              <tr>
                <th className="table-th">Order ID</th>
                <th className="table-th">Customer & Phone</th>
                <th className="table-th">Delivery Address</th>
                <th className="table-th">Products</th>
                <th className="table-th">Delivery Date</th>
                <th className="table-th text-right">Remaining Bal.</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => {
                const balance = Math.max(0, order.totalAmount - order.advancePaid);
                return (
                  <tr
                    key={order.id}
                    onClick={() => navigate(`/deliveries/${order.id}`)}
                    className="cursor-pointer transition-colors hover:bg-blue-50/35"
                  >
                    <td className="table-td font-mono text-xs font-bold text-[#2563EB]">{order.id}</td>
                    <td className="table-td">
                      <p className="font-semibold text-[#172B4D]">{order.customerName}</p>
                      <p className="text-[11px] text-slate-500">{order.phone}</p>
                    </td>
                    <td className="table-td text-xs text-slate-600 max-w-[200px] truncate">
                      {order.address}
                    </td>
                    <td className="table-td text-xs text-slate-700 max-w-[170px] truncate">
                      {order.items[0]?.name}
                      {order.items.length > 1 ? ` +${order.items.length - 1}` : ''}
                    </td>
                    <td className="table-td text-xs font-medium text-slate-700">
                      {formatDate(order.expectedCustomerDelivery)}
                    </td>
                    <td className="table-td text-right">
                      {balance > 0 ? (
                        <span className="font-semibold text-amber-600">
                          {formatCurrency(balance, currency)}
                        </span>
                      ) : (
                        <Badge variant="success">Settled</Badge>
                      )}
                    </td>
                    <td className="table-td" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={order.deliveryStatus}
                        onChange={(e) => {
                          updateDeliveryStatus(order.id, e.target.value);
                          addToast(`${order.id} delivery set to "${e.target.value}".`, 'success');
                        }}
                        className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 focus:border-[#2563EB] focus:outline-none"
                      >
                        {DELIVERY_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="table-td text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => navigate(`/deliveries/${order.id}`)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-[#2563EB]"
                        title="Delivery details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </PageTransition>
  );
}
