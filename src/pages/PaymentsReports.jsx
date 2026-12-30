import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  Wallet,
  Banknote,
  CreditCard,
  TrendingUp,
  ClipboardList,
  ShoppingCart,
  AlertCircle,
  Truck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatCurrencyShort, formatDate, formatDateTime } from '../utils/format';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import { PageTransition } from '../components/ui/PageTransition';

const REPORT_TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'advance', label: 'Advance Payments' },
  { key: 'final', label: 'Final Payments' },
  { key: 'outstanding', label: 'Outstanding Balances' },
  { key: 'pos', label: 'POS Sales' },
  { key: 'orders', label: 'Customer Orders' },
  { key: 'purchases', label: 'Supplier Purchases' },
];

const METHOD_COLORS = {
  Cash: '#16A34A',
  Card: '#2563EB',
  'Bank Transfer': '#172B4D',
  'Digital Wallet': '#0EA5E9',
};

export default function PaymentsReports() {
  const { payments, orders, posSales, purchaseOrders, settings } = useApp();
  const currency = settings?.currency || 'USD';

  const [tab, setTab] = useState('overview');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      const d = p.date.split('T')[0];
      if (dateFrom && d < dateFrom) return false;
      if (dateTo && d > dateTo) return false;
      return true;
    });
  }, [payments, dateFrom, dateTo]);

  const metrics = useMemo(() => {
    const totalAdvance = filteredPayments
      .filter((p) => p.type === 'Advance')
      .reduce((s, p) => s + p.amount, 0);
    const totalFinal = filteredPayments
      .filter((p) => p.type === 'Final')
      .reduce((s, p) => s + p.amount, 0);
    const cashCol = filteredPayments
      .filter((p) => p.method === 'Cash')
      .reduce((s, p) => s + p.amount, 0);
    const cardCol = filteredPayments
      .filter((p) => p.method === 'Card')
      .reduce((s, p) => s + p.amount, 0);
    const outstanding = orders.reduce((s, o) => s + Math.max(0, o.totalAmount - o.advancePaid), 0);
    const posTotal = posSales.reduce((s, x) => s + x.totalAmount, 0);
    const orderTotal = orders.reduce((s, o) => s + o.totalAmount, 0);
    const purchaseTotal = purchaseOrders.reduce((s, po) => s + po.totalAmount, 0);
    return {
      totalAdvance,
      totalFinal,
      cashCol,
      cardCol,
      outstanding,
      posTotal,
      orderTotal,
      purchaseTotal,
    };
  }, [filteredPayments, orders, posSales, purchaseOrders]);

  const methodPieData = useMemo(() => {
    const map = {};
    filteredPayments.forEach((p) => {
      map[p.method] = (map[p.method] || 0) + p.amount;
    });
    return Object.entries(map).map(([name, value]) => ({
      name,
      value,
      color: METHOD_COLORS[name] || '#64748B',
    }));
  }, [filteredPayments]);

  const channelBarData = [
    { name: 'Customer Orders', amount: metrics.orderTotal, color: '#172B4D' },
    { name: 'POS Sales', amount: metrics.posTotal, color: '#2563EB' },
    { name: 'Supplier POs', amount: metrics.purchaseTotal, color: '#F59E0B' },
  ];

  const outstandingOrders = orders.filter((o) => o.totalAmount - o.advancePaid > 0);

  return (
    <PageTransition className="space-y-5">
      {/* Header & Date Filter */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#172B4D]">Payments & Reports</h2>
          <p className="text-sm text-slate-500">
            Analyze advances, final collections, cash/card splits, POS vs customer orders & supplier spend.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="input-field !w-auto text-xs"
            aria-label="From date"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="input-field !w-auto text-xs"
            aria-label="To date"
          />
          {(dateFrom || dateTo) && (
            <button
              type="button"
              onClick={() => {
                setDateFrom('');
                setDateTo('');
              }}
              className="btn-ghost text-xs"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Advance Collected"
          value={formatCurrency(metrics.totalAdvance, currency)}
          icon={Wallet}
          tone="blue"
        />
        <StatCard
          title="Cash Collection"
          value={formatCurrency(metrics.cashCol, currency)}
          icon={Banknote}
          tone="green"
        />
        <StatCard
          title="Card Collection"
          value={formatCurrency(metrics.cardCol, currency)}
          icon={CreditCard}
          tone="navy"
        />
        <StatCard
          title="Outstanding Balances"
          value={formatCurrency(metrics.outstanding, currency)}
          icon={AlertCircle}
          tone="amber"
          subtitle={`${outstandingOrders.length} orders pending`}
        />
      </div>

      {/* Report Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {REPORT_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all ${
              tab === t.key
                ? 'bg-[#172B4D] text-white border-[#172B4D]'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview Charts */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="card p-5">
            <h3 className="text-sm font-bold text-[#172B4D] mb-1">Collections by Payment Method</h3>
            <p className="text-xs text-slate-500 mb-4">Cash, card, bank transfer & digital wallet share</p>
            <div className="h-[260px] w-full flex flex-col sm:flex-row items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={methodPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={92}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {methodPieData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => formatCurrency(v, currency)}
                    contentStyle={{ borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 min-w-[160px] w-full sm:w-auto pt-3 sm:pt-0">
                {methodPieData.map((m) => (
                  <div key={m.name} className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                      <span className="text-slate-600">{m.name}</span>
                    </div>
                    <span className="font-bold text-[#172B4D]">{formatCurrencyShort(m.value, currency)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-bold text-[#172B4D] mb-1">Revenue vs Supplier Spend</h3>
            <p className="text-xs text-slate-500 mb-4">Customer order volume, POS sales & PO totals</p>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={channelBarData} margin={{ top: 10, right: 16, left: -8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => formatCurrencyShort(v, currency)}
                  />
                  <Tooltip
                    formatter={(v) => formatCurrency(v, currency)}
                    contentStyle={{ borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                  />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]} barSize={46}>
                    {channelBarData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Report Table */}
      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#172B4D]">
            {REPORT_TABS.find((t) => t.key === tab)?.label} Report
          </h3>
          <span className="text-xs text-slate-500">
            {tab === 'outstanding'
              ? `${outstandingOrders.length} records`
              : tab === 'pos'
              ? `${posSales.length} sales`
              : tab === 'orders'
              ? `${orders.length} orders`
              : tab === 'purchases'
              ? `${purchaseOrders.length} POs`
              : `${filteredPayments.length} transactions`}
          </span>
        </div>

        <div className="overflow-x-auto">
          {(tab === 'overview' || tab === 'advance' || tab === 'final') && (
            <table className="w-full min-w-[700px]">
              <thead>
                <tr>
                  <th className="table-th">Payment ID</th>
                  <th className="table-th">Source / Ref</th>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Type</th>
                  <th className="table-th">Method</th>
                  <th className="table-th">Date</th>
                  <th className="table-th text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments
                  .filter((p) => {
                    if (tab === 'advance') return p.type === 'Advance';
                    if (tab === 'final') return p.type === 'Final';
                    return true;
                  })
                  .map((pay) => (
                    <tr key={pay.id} className="hover:bg-slate-50/70">
                      <td className="table-td font-mono text-xs font-bold text-[#2563EB]">{pay.id}</td>
                      <td className="table-td text-xs">
                        <span className="font-semibold text-slate-800">{pay.referenceId}</span>
                        <span className="text-slate-400 ml-1.5">({pay.source})</span>
                      </td>
                      <td className="table-td font-medium text-slate-900">{pay.customerName}</td>
                      <td className="table-td">
                        <Badge variant={pay.type === 'Advance' ? 'info' : 'success'}>{pay.type}</Badge>
                      </td>
                      <td className="table-td text-xs text-slate-600">{pay.method}</td>
                      <td className="table-td text-xs text-slate-500">{formatDateTime(pay.date)}</td>
                      <td className="table-td text-right font-bold text-[#16A34A]">
                        {formatCurrency(pay.amount, currency)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}

          {tab === 'outstanding' && (
            <table className="w-full min-w-[680px]">
              <thead>
                <tr>
                  <th className="table-th">Order ID</th>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Status</th>
                  <th className="table-th text-right">Total</th>
                  <th className="table-th text-right">Paid</th>
                  <th className="table-th text-right">Remaining Due</th>
                </tr>
              </thead>
              <tbody>
                {outstandingOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/70">
                    <td className="table-td font-mono text-xs font-bold text-[#2563EB]">{o.id}</td>
                    <td className="table-td font-semibold text-slate-900">{o.customerName}</td>
                    <td className="table-td">
                      <Badge dot>{o.status}</Badge>
                    </td>
                    <td className="table-td text-right">{formatCurrency(o.totalAmount, currency)}</td>
                    <td className="table-td text-right text-[#16A34A]">{formatCurrency(o.advancePaid, currency)}</td>
                    <td className="table-td text-right font-bold text-amber-600">
                      {formatCurrency(o.totalAmount - o.advancePaid, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'pos' && (
            <table className="w-full min-w-[680px]">
              <thead>
                <tr>
                  <th className="table-th">Receipt</th>
                  <th className="table-th">Date</th>
                  <th className="table-th">Items</th>
                  <th className="table-th">Method</th>
                  <th className="table-th text-right">Discount</th>
                  <th className="table-th text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {posSales.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="table-td font-mono text-xs font-bold text-[#2563EB]">{s.id}</td>
                    <td className="table-td text-xs text-slate-500">{formatDateTime(s.date)}</td>
                    <td className="table-td text-xs text-slate-700">
                      {s.items.reduce((sum, i) => sum + i.quantity, 0)} unit(s)
                    </td>
                    <td className="table-td text-xs text-slate-600">{s.paymentMethod}</td>
                    <td className="table-td text-right text-xs text-slate-500">
                      {formatCurrency(s.discount, currency)}
                    </td>
                    <td className="table-td text-right font-bold text-[#172B4D]">
                      {formatCurrency(s.totalAmount, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'orders' && (
            <table className="w-full min-w-[680px]">
              <thead>
                <tr>
                  <th className="table-th">Order ID</th>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Order Date</th>
                  <th className="table-th">Status</th>
                  <th className="table-th text-right">Total Value</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/70">
                    <td className="table-td font-mono text-xs font-bold text-[#2563EB]">{o.id}</td>
                    <td className="table-td font-semibold text-slate-900">{o.customerName}</td>
                    <td className="table-td text-xs text-slate-500">{formatDate(o.orderDate)}</td>
                    <td className="table-td">
                      <Badge dot>{o.status}</Badge>
                    </td>
                    <td className="table-td text-right font-bold text-[#172B4D]">
                      {formatCurrency(o.totalAmount, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'purchases' && (
            <table className="w-full min-w-[680px]">
              <thead>
                <tr>
                  <th className="table-th">PO ID</th>
                  <th className="table-th">Supplier</th>
                  <th className="table-th">Order Date</th>
                  <th className="table-th">Status</th>
                  <th className="table-th text-right">Total Cost</th>
                </tr>
              </thead>
              <tbody>
                {purchaseOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-50/70">
                    <td className="table-td font-mono text-xs font-bold text-[#2563EB]">{po.id}</td>
                    <td className="table-td font-semibold text-slate-900">{po.supplierName}</td>
                    <td className="table-td text-xs text-slate-500">{formatDate(po.orderDate)}</td>
                    <td className="table-td">
                      <Badge dot>{po.status}</Badge>
                    </td>
                    <td className="table-td text-right font-bold text-[#172B4D]">
                      {formatCurrency(po.totalAmount, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
