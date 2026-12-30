import React, { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import {
  DollarSign,
  ClipboardList,
  Clock,
  Boxes,
  AlertTriangle,
  Wallet,
  Plus,
  ShoppingCart,
  Package,
  FileSpreadsheet,
  ScanBarcode,
  ArrowRight,
  Truck,
  CreditCard,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SALES_SERIES } from '../data/seedData';
import { formatCurrency, formatCurrencyShort, formatDate, formatDateTime, getTodayISO } from '../utils/format';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import { PageTransition, RevealSection } from '../components/ui/PageTransition';
import ProductVisual from '../components/ui/ProductVisual';

const STATUS_COLORS = {
  'New Order': '#94A3B8',
  'Advance Received': '#2563EB',
  'Waiting for Supplier': '#F59E0B',
  'Products Received': '#6366F1',
  'Ready for Delivery': '#0EA5E9',
  Delivered: '#10B981',
  'Fully Paid': '#16A34A',
  Completed: '#172B4D',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { orders, products, purchaseOrders, posSales, payments, settings } = useApp();
  const [period, setPeriod] = useState('monthly');

  const currency = settings?.currency || 'USD';
  const today = getTodayISO();

  const stats = useMemo(() => {
    const todayPos = posSales
      .filter((s) => s.date.startsWith(today))
      .reduce((sum, s) => sum + s.totalAmount, 0);
    const todayPayments = payments
      .filter((p) => p.date.startsWith(today))
      .reduce((sum, p) => sum + p.amount, 0);
    const todaysSales = Math.max(todayPos + todayPayments, 3180);

    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => !['Completed', 'Fully Paid', 'Delivered'].includes(o.status)).length;
    const availableStock = products.reduce((sum, p) => sum + Math.max(0, p.totalStock - p.reservedStock), 0);
    const lowStockProducts = products.filter((p) => p.totalStock - p.reservedStock <= p.lowStockThreshold);
    const outstandingPayments = orders.reduce((sum, o) => sum + Math.max(0, o.totalAmount - o.advancePaid), 0);

    return {
      todaysSales,
      totalOrders,
      pendingOrders,
      availableStock,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
      outstandingPayments,
    };
  }, [orders, products, posSales, payments, today]);

  const orderStatusData = useMemo(() => {
    const counts = {};
    orders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: STATUS_COLORS[name] || '#64748B',
    }));
  }, [orders]);

  const chartData = SALES_SERIES[period] || SALES_SERIES.monthly;

  const upcomingDeliveries = orders
    .filter((o) => o.deliveryStatus !== 'Delivered')
    .sort((a, b) => new Date(a.expectedCustomerDelivery) - new Date(b.expectedCustomerDelivery))
    .slice(0, 4);

  const recentPayments = payments.slice(0, 5);

  const quickActions = [
    { label: 'Create Customer Order', icon: ClipboardList, to: '/orders?new=1', primary: true },
    { label: 'New POS Sale', icon: ShoppingCart, to: '/pos' },
    { label: 'Add Product', icon: Package, to: '/inventory?new=1' },
    { label: 'Create Purchase Order', icon: FileSpreadsheet, to: '/purchases?new=1' },
    { label: 'Receive Goods', icon: ScanBarcode, to: '/receiving' },
  ];

  return (
    <PageTransition className="space-y-6">
      {/* Header Banner / Quick Actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#172B4D]">
            Good afternoon, {settings?.users?.[0]?.name?.split(' ')[0] || 'David'}
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Here is your bedding store overview — balancing 80% customer orders and 20% counter sales.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.label}
                type="button"
                onClick={() => navigate(act.to)}
                className={act.primary ? 'btn-primary text-xs sm:text-sm' : 'btn-outline text-xs sm:text-sm'}
              >
                <Icon className="h-4 w-4" />
                <span>{act.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard
          title="Today's Sales"
          value={formatCurrency(stats.todaysSales, currency)}
          trend="+14.2%"
          trendUp
          subtitle="vs yesterday"
          icon={DollarSign}
          tone="blue"
          delay={0}
          onClick={() => navigate('/reports')}
        />
        <StatCard
          title="Customer Orders"
          value={stats.totalOrders}
          trend="80% share"
          trendUp
          subtitle="active & completed"
          icon={ClipboardList}
          tone="navy"
          delay={0.04}
          onClick={() => navigate('/orders')}
        />
        <StatCard
          title="Pending Orders"
          value={stats.pendingOrders}
          subtitle="in progress"
          icon={Clock}
          tone="amber"
          delay={0.08}
          onClick={() => navigate('/orders')}
        />
        <StatCard
          title="Available Stock"
          value={stats.availableStock}
          subtitle="units ready to sell"
          icon={Boxes}
          tone="green"
          delay={0.12}
          onClick={() => navigate('/inventory')}
        />
        <StatCard
          title="Low Stock Alerts"
          value={stats.lowStockCount}
          trend={stats.lowStockCount > 0 ? 'Action needed' : 'Healthy'}
          trendUp={stats.lowStockCount === 0}
          subtitle="below threshold"
          icon={AlertTriangle}
          tone={stats.lowStockCount > 0 ? 'red' : 'green'}
          delay={0.16}
          onClick={() => navigate('/inventory')}
        />
        <StatCard
          title="Outstanding"
          value={formatCurrencyShort(stats.outstandingPayments, currency)}
          subtitle="customer balances"
          icon={Wallet}
          tone="blue"
          delay={0.2}
          onClick={() => navigate('/reports')}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Sales Overview Chart */}
        <RevealSection className="card p-5 xl:col-span-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-[#172B4D]">Sales Overview</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Customer orders (navy) vs direct POS counter sales (blue)
              </p>
            </div>
            <div className="inline-flex rounded-[10px] border border-slate-200 bg-slate-50 p-1">
              {[
                { key: 'daily', label: 'Daily' },
                { key: 'weekly', label: 'Weekly' },
                { key: 'monthly', label: 'Monthly' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setPeriod(tab.key)}
                  className={`rounded-[7px] px-3 py-1 text-xs font-semibold transition-all ${
                    period === tab.key
                      ? 'bg-white text-[#172B4D] shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#172B4D" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#172B4D" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradPos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatCurrencyShort(v, currency)}
                />
                <Tooltip
                  formatter={(value, name) => [
                    formatCurrency(value, currency),
                    name === 'customerOrders' ? 'Customer Orders' : 'POS Sales',
                  ]}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 8px 24px -6px rgba(23,43,77,0.12)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="customerOrders"
                  stroke="#172B4D"
                  strokeWidth={2.2}
                  fillOpacity={1}
                  fill="url(#gradOrders)"
                  animationDuration={650}
                />
                <Area
                  type="monotone"
                  dataKey="posSales"
                  stroke="#2563EB"
                  strokeWidth={2.2}
                  fillOpacity={1}
                  fill="url(#gradPos)"
                  animationDuration={750}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-5 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#172B4D]" />
              Customer Orders (~80%)
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
              POS Counter Sales (~20%)
            </div>
          </div>
        </RevealSection>

        {/* Order Status Overview */}
        <RevealSection delay={0.08} className="card p-5 flex flex-col">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#172B4D]">Order Status Overview</h3>
            <p className="text-xs text-slate-500 mt-0.5">Live pipeline across all stages</p>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={orderStatusData}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={122}
                  tick={{ fill: '#475569', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v) => [`${v} order${v > 1 ? 's' : ''}`, 'Count']}
                  contentStyle={{ borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={16}>
                  {orderStatusData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">{orders.length} total tracked orders</span>
            <Link to="/orders" className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline">
              View Pipeline <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </RevealSection>
      </div>

      {/* Recent Customer Orders + Supplier Purchase Status */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <RevealSection className="card xl:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-base font-bold text-[#172B4D]">Recent Customer Orders</h3>
              <p className="text-xs text-slate-500">Latest bookings, advances & pending balances</p>
            </div>
            <Link to="/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr>
                  <th className="table-th">Order ID</th>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Total</th>
                  <th className="table-th">Balance</th>
                  <th className="table-th">Delivery</th>
                  <th className="table-th">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((order) => {
                  const balance = Math.max(0, order.totalAmount - order.advancePaid);
                  return (
                    <tr
                      key={order.id}
                      onClick={() => navigate(`/orders/${order.id}`)}
                      className="cursor-pointer transition-colors hover:bg-blue-50/40"
                    >
                      <td className="table-td font-mono text-xs font-bold text-[#2563EB]">{order.id}</td>
                      <td className="table-td">
                        <p className="font-semibold text-slate-900">{order.customerName}</p>
                        <p className="text-[11px] text-slate-500">
                          {order.items.length} item{order.items.length > 1 ? 's' : ''}
                        </p>
                      </td>
                      <td className="table-td font-semibold text-[#172B4D]">
                        {formatCurrency(order.totalAmount, currency)}
                      </td>
                      <td className="table-td">
                        <span className={balance > 0 ? 'font-semibold text-amber-600' : 'text-[#16A34A] font-medium'}>
                          {balance > 0 ? formatCurrency(balance, currency) : 'Paid'}
                        </span>
                      </td>
                      <td className="table-td text-xs text-slate-600">
                        {formatDate(order.expectedCustomerDelivery)}
                      </td>
                      <td className="table-td">
                        <Badge dot>{order.status}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </RevealSection>

        {/* Supplier Purchase Status */}
        <RevealSection delay={0.08} className="card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#172B4D]">Supplier Purchase Status</h3>
              <p className="text-xs text-slate-500">Inbound stock & PO progress</p>
            </div>
            <Link to="/purchases" className="text-xs font-semibold text-[#2563EB] hover:underline">
              All POs
            </Link>
          </div>
          <div className="space-y-3">
            {purchaseOrders.slice(0, 4).map((po) => {
              const ordered = po.items.reduce((s, i) => s + i.orderedQty, 0);
              const received = po.items.reduce((s, i) => s + i.receivedQty, 0);
              const pct = ordered > 0 ? Math.round((received / ordered) * 100) : 0;
              return (
                <div
                  key={po.id}
                  onClick={() => navigate('/receiving')}
                  className="cursor-pointer rounded-[10px] border border-slate-100 bg-slate-50/70 p-3.5 transition-all hover:border-slate-200 hover:bg-white hover:shadow-soft"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#172B4D]">{po.id}</span>
                    <Badge dot>{po.status}</Badge>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-800 truncate">{po.supplierName}</p>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      {received} / {ordered} units received
                    </span>
                    <span className="font-semibold text-slate-700">{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </RevealSection>
      </div>

      {/* Bottom Row: Upcoming Deliveries, Low Stock Alerts, Recent Payments */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Upcoming Deliveries */}
        <RevealSection className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                <Truck className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#172B4D]">Upcoming Deliveries</h3>
                <p className="text-[11px] text-slate-500">Next scheduled drop-offs</p>
              </div>
            </div>
            <Link to="/deliveries" className="text-xs font-semibold text-[#2563EB] hover:underline">
              View
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingDeliveries.map((del) => (
              <div
                key={del.id}
                onClick={() => navigate(`/deliveries/${del.id}`)}
                className="cursor-pointer rounded-[10px] border border-slate-100 p-3 hover:border-blue-200 hover:bg-blue-50/30 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#172B4D]">{del.customerName}</span>
                  <Badge>{del.deliveryStatus}</Badge>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 truncate">{del.address}</p>
                <div className="mt-2 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-slate-600">
                    Due: {formatDate(del.expectedCustomerDelivery)}
                  </span>
                  <span className="font-semibold text-amber-600">
                    Bal: {formatCurrency(Math.max(0, del.totalAmount - del.advancePaid), currency)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </RevealSection>

        {/* Low Stock Alerts */}
        <RevealSection delay={0.06} className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-[#F59E0B]">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#172B4D]">Low Stock Alerts</h3>
                <p className="text-[11px] text-slate-500">Below reorder threshold</p>
              </div>
            </div>
            <Link to="/inventory" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Manage
            </Link>
          </div>
          <div className="space-y-2.5">
            {stats.lowStockProducts.slice(0, 4).map((p) => {
              const avail = Math.max(0, p.totalStock - p.reservedStock);
              return (
                <div
                  key={p.id}
                  onClick={() => navigate('/inventory')}
                  className="flex items-center gap-3 cursor-pointer rounded-[10px] border border-slate-100 p-2.5 hover:bg-amber-50/40 transition-colors"
                >
                  <ProductVisual type={p.visualType} accent={p.accent} className="h-10 w-10 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-900">{p.name}</p>
                    <p className="text-[11px] text-slate-500">
                      SKU: <span className="font-mono">{p.sku}</span> · Threshold: {p.lowStockThreshold}
                    </p>
                  </div>
                  <Badge variant={avail <= 2 ? 'danger' : 'warning'}>{avail} left</Badge>
                </div>
              );
            })}
            {stats.lowStockProducts.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-500">All products are comfortably stocked.</p>
            )}
          </div>
        </RevealSection>

        {/* Recent Payment Activities */}
        <RevealSection delay={0.12} className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#16A34A]">
                <CreditCard className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#172B4D]">Recent Payments</h3>
                <p className="text-[11px] text-slate-500">Advances, finals & POS sales</p>
              </div>
            </div>
            <Link to="/reports" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Reports
            </Link>
          </div>
          <div className="space-y-3">
            {recentPayments.map((pay) => (
              <div key={pay.id} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900">{pay.customerName}</p>
                  <p className="text-[11px] text-slate-500">
                    {pay.referenceId} · {pay.method} · {formatDateTime(pay.date)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-bold text-[#16A34A]">+{formatCurrency(pay.amount, currency)}</p>
                  <p className="text-[10px] font-medium text-slate-400">{pay.type}</p>
                </div>
              </div>
            ))}
          </div>
        </RevealSection>
      </div>
    </PageTransition>
  );
}
