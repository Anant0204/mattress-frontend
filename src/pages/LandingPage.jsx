import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BedDouble,
  ArrowRight,
  ClipboardList,
  ShoppingCart,
  Package,
  ScanBarcode,
  Truck,
  BarChart3,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  Layers,
  Clock,
  Printer,
  Menu,
  X,
} from 'lucide-react';
import { BarcodeSVG } from '../components/ui/BarcodeSVG';
import ProductVisual from '../components/ui/ProductVisual';

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, delay, ease: [0.16, 1, 0.3, 1] },
  }),
};

const NAV_LINKS = [
  { label: 'Workflow', href: '#workflow' },
  { label: 'Modules', href: '#modules' },
  { label: 'Live Preview', href: '#preview' },
  { label: 'Why SlumberFlow', href: '#benefits' },
];

const MODULES = [
  {
    icon: ClipboardList,
    title: 'Customer Orders',
    badge: '80% Revenue',
    desc: 'Capture custom mattress & base orders, collect advances, allocate stock, and track every stage on a visual timeline.',
    to: '/orders',
    tone: 'bg-blue-50 text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white',
  },
  {
    icon: ShoppingCart,
    title: 'POS / Counter Sales',
    badge: '20% Revenue',
    desc: 'Fast walk-in counter billing with barcode scanning, category filters, discounts, split payments, and printable receipts.',
    to: '/pos',
    tone: 'bg-navy-50 text-[#172B4D] group-hover:bg-[#172B4D] group-hover:text-white',
  },
  {
    icon: Package,
    title: 'Products & Inventory',
    badge: 'Live Stock',
    desc: 'Track total, reserved, and available quantities across Mattresses, Bed Bases, Pillows, and Bedding Accessories.',
    to: '/inventory',
    tone: 'bg-emerald-50 text-[#16A34A] group-hover:bg-[#16A34A] group-hover:text-white',
  },
  {
    icon: ScanBarcode,
    title: 'Purchases & Receiving',
    badge: 'Barcode Ready',
    desc: 'Raise supplier purchase orders, support partial goods receiving, scan cartons in, and print retail barcode labels.',
    to: '/receiving',
    tone: 'bg-amber-50 text-[#D97706] group-hover:bg-[#D97706] group-hover:text-white',
  },
  {
    icon: Truck,
    title: 'Deliveries & Balances',
    badge: 'Dispatch',
    desc: 'Monitor scheduled drop-offs, update driver progress, confirm customer deliveries, and collect final balances on arrival.',
    to: '/deliveries',
    tone: 'bg-sky-50 text-sky-600 group-hover:bg-sky-600 group-hover:text-white',
  },
  {
    icon: BarChart3,
    title: 'Payments & Reports',
    badge: 'Analytics',
    desc: 'Real-time visibility into advances, cash vs card collections, outstanding balances, POS sales, and supplier spend.',
    to: '/reports',
    tone: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white',
  },
];

const CUSTOMER_ORDER_STEPS = [
  { num: 1, title: 'Create Order', desc: 'Select mattress, size & delivery date' },
  { num: 2, title: 'Collect Advance', desc: 'Record deposit & lock customer balance' },
  { num: 3, title: 'Supplier Purchase', desc: 'Raise PO if stock needs replenishment' },
  { num: 4, title: 'Receive Goods', desc: 'Scan barcodes & support partial drops' },
  { num: 5, title: 'Allocate & Deliver', desc: 'Schedule driver & confirm handover' },
  { num: 6, title: 'Final Payment', desc: 'Collect balance & complete order' },
];

const POS_STEPS = [
  { num: 1, title: 'Scan or Search', desc: 'Barcode scan pillows, sheets & toppers' },
  { num: 2, title: 'Build Cart', desc: 'Adjust quantities & apply discounts' },
  { num: 3, title: 'Take Payment', desc: 'Cash, card or digital wallet checkout' },
  { num: 4, title: 'Print Receipt & Sync', desc: 'Generate receipt & deduct stock live' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [workflowTab, setWorkflowTab] = useState('orders');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] overflow-x-hidden">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#172B4D] text-white shadow-sm">
              <BedDouble className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-[#172B4D]">
                SlumberFlow
              </span>
              <span className="block text-[10px] font-medium text-slate-500">
                Bedding Retail OS
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-600 transition-colors hover:text-[#172B4D]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <Link to="/login" className="btn-outline !py-2 text-xs sm:text-sm">
              Login
            </Link>
            <Link to="/dashboard" className="btn-primary !py-2 text-xs sm:text-sm">
              Open Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden space-y-2 shadow-soft">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 flex flex-col gap-2">
              <Link to="/dashboard" className="btn-primary w-full">
                Open Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/login" className="btn-outline w-full">
                Login
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative pt-14 pb-16 sm:pt-20 sm:pb-24">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.08),_transparent_70%)]" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0}
              className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-3.5 py-1 text-xs font-semibold text-[#2563EB]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Purpose-built for Mattresses, Bed Bases & Bedding Retail
            </motion.div>

            <motion.h1
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.07}
              className="mt-6 text-3xl font-extrabold tracking-tight text-[#172B4D] sm:text-5xl sm:leading-[1.12]"
            >
              Run your entire bedding store from{' '}
              <span className="text-[#2563EB]">one calm dashboard.</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.14}
              className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg"
            >
              Manage advance-booked customer orders, fast counter POS billing, supplier purchase
              orders, barcode goods receiving, and final delivery balances — all designed for how
              modern bedding retailers actually work.
            </motion.p>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.21}
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <Link to="/dashboard" className="btn-primary px-6 py-3 text-sm sm:text-base">
                Launch Live Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/orders" className="btn-outline px-6 py-3 text-sm sm:text-base">
                Explore Customer Orders
              </Link>
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.26}
              className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500"
            >
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" /> Interactive local demo data
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" /> Desktop, tablet & mobile ready
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" /> Barcode & receipt print UI
              </span>
            </motion.div>
          </div>

          {/* Interactive Dashboard Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-12 max-w-5xl rounded-[16px] border border-slate-200 bg-white p-2 sm:p-3 shadow-elevated"
          >
            <div className="overflow-hidden rounded-[12px] border border-slate-200/80 bg-[#F8FAFC]">
              {/* Mock Browser / App Chrome */}
              <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
                  <span className="ml-3 hidden sm:inline rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
                    slumberflow.app / dashboard
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                >
                  Open interactive app <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Mini Dashboard Layout */}
              <div className="grid grid-cols-12">
                {/* Mini Sidebar */}
                <div className="hidden sm:flex sm:col-span-3 flex-col gap-1.5 bg-[#172B4D] p-4 text-slate-300">
                  <div className="mb-3 flex items-center gap-2 text-white">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563EB]">
                      <BedDouble className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-bold">SlumberFlow</span>
                  </div>
                  {[
                    { label: 'Dashboard', active: true },
                    { label: 'Customer Orders', badge: '5' },
                    { label: 'POS / Counter' },
                    { label: 'Inventory', badge: '3' },
                    { label: 'Goods Receiving' },
                    { label: 'Deliveries' },
                  ].map((n) => (
                    <div
                      key={n.label}
                      className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-xs font-medium ${
                        n.active ? 'bg-[#2563EB] text-white' : 'text-blue-100/75'
                      }`}
                    >
                      <span>{n.label}</span>
                      {n.badge && (
                        <span className="rounded-full bg-white/15 px-1.5 py-0.2 text-[10px]">
                          {n.badge}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {/* Mini Main Canvas */}
                <div className="col-span-12 sm:col-span-9 p-4 sm:p-5 space-y-4">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                      { label: "Today's Sales", value: '$3,180', delta: '+14.2%', color: 'text-[#16A34A]' },
                      { label: 'Customer Orders', value: '7 Active', delta: '80% share', color: 'text-[#2563EB]' },
                      { label: 'Available Stock', value: '122 Units', delta: '12 SKUs', color: 'text-slate-600' },
                      { label: 'Pending Balance', value: '$4,284', delta: 'On delivery', color: 'text-amber-600' },
                    ].map((kpi) => (
                      <div key={kpi.label} className="rounded-[10px] border border-slate-200/80 bg-white p-3">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                          {kpi.label}
                        </p>
                        <p className="mt-1 text-base sm:text-lg font-bold text-[#172B4D]">{kpi.value}</p>
                        <p className={`mt-0.5 text-[10px] font-semibold ${kpi.color}`}>{kpi.delta}</p>
                      </div>
                    ))}
                  </div>

                  {/* Mini Chart + Live Order Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                    <div className="rounded-[10px] border border-slate-200/80 bg-white p-4 lg:col-span-2">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-bold text-[#172B4D]">Revenue Mix (Orders vs POS)</p>
                        <span className="text-[10px] font-semibold text-slate-400">Last 6 months</span>
                      </div>
                      <div className="flex h-28 items-end gap-2.5 pt-2">
                        {[
                          { m: 'Jul', a: ['55%', '78%', '48%', '68%', '55%'], b: ['18%', '32%', '24%', '16%', '18%'], d: 3.4 },
                          { m: 'Aug', a: ['66%', '46%', '82%', '60%', '66%'], b: ['22%', '38%', '20%', '30%', '22%'], d: 3.8 },
                          { m: 'Sep', a: ['60%', '84%', '52%', '72%', '60%'], b: ['20%', '28%', '42%', '22%', '20%'], d: 3.2 },
                          { m: 'Oct', a: ['74%', '54%', '88%', '64%', '74%'], b: ['24%', '40%', '26%', '34%', '24%'], d: 3.6 },
                          { m: 'Nov', a: ['86%', '62%', '94%', '72%', '86%'], b: ['28%', '44%', '22%', '36%', '28%'], d: 4.0 },
                          { m: 'Dec', a: ['96%', '70%', '88%', '98%', '96%'], b: ['32%', '48%', '30%', '42%', '32%'], d: 3.5 },
                        ].map((bar, idx) => (
                          <div key={bar.m} className="flex-1 flex flex-col items-center gap-1.5">
                            <div className="w-full flex items-end justify-center gap-1 h-24">
                              <motion.div
                                className="w-2.5 sm:w-3.5 rounded-t bg-[#172B4D]"
                                initial={{ height: bar.a[0] }}
                                animate={{ height: bar.a }}
                                transition={{
                                  duration: bar.d,
                                  repeat: Infinity,
                                  ease: 'easeInOut',
                                  delay: idx * 0.18,
                                }}
                              />
                              <motion.div
                                className="w-2.5 sm:w-3.5 rounded-t bg-[#2563EB]"
                                initial={{ height: bar.b[0] }}
                                animate={{ height: bar.b }}
                                transition={{
                                  duration: bar.d + 0.4,
                                  repeat: Infinity,
                                  ease: 'easeInOut',
                                  delay: idx * 0.22,
                                }}
                              />
                            </div>
                            <span className="text-[10px] font-medium text-slate-400">{bar.m}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-[10px] border border-slate-200/80 bg-white p-4 space-y-2.5">
                      <p className="text-xs font-bold text-[#172B4D]">Recent Order</p>
                      <div className="flex items-center gap-2.5">
                        <ProductVisual type="mattress" accent="#2563EB" className="h-10 w-11 shrink-0" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-800">
                            ORD-1041 · Bennett
                          </p>
                          <p className="text-[10px] text-slate-500">King Hybrid + Base</p>
                        </div>
                      </div>
                      <div className="space-y-1.5 pt-1 text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Total</span>
                          <span className="font-bold text-[#172B4D]">$2,398.00</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Advance Paid</span>
                          <span className="font-semibold text-[#16A34A]">$1,000.00</span>
                        </div>
                        <div className="flex justify-between border-t border-slate-100 pt-1.5">
                          <span className="text-slate-500">Balance Due</span>
                          <span className="font-bold text-amber-600">$1,398.00</span>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-2.5 py-0.5 text-[10px] font-semibold text-sky-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                        Ready for Delivery
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="border-y border-slate-200/80 bg-white py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            { value: '80 / 20', label: 'Customer Orders vs POS split built in' },
            { value: '7 Stages', label: 'Visual order-to-settlement progress tracking' },
            { value: '100% Live', label: 'Stock updates on receiving & counter sales' },
            { value: '10 Modules', label: 'End-to-end retail ops under one clean UI' },
          ].map((stat) => (
            <div key={stat.label} className="text-center sm:text-left">
              <p className="text-2xl font-extrabold tracking-tight text-[#172B4D] sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Dual Business Workflow */}
      <section id="workflow" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Real Retail Workflows
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#172B4D] sm:text-4xl">
              Built around how bedding stores actually sell
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Most mattresses sell via advance customer orders, while pillows and accessories move
              at the counter. SlumberFlow handles both smoothly.
            </p>
          </div>

          {/* Workflow Toggle */}
          <div className="mt-8 flex justify-center">
            <div className="inline-flex rounded-[12px] border border-slate-200 bg-white p-1 shadow-soft">
              <button
                type="button"
                onClick={() => setWorkflowTab('orders')}
                className={`rounded-[9px] px-4 py-2 text-xs sm:text-sm font-semibold transition-all ${
                  workflowTab === 'orders'
                    ? 'bg-[#172B4D] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Customer Orders (80%)
              </button>
              <button
                type="button"
                onClick={() => setWorkflowTab('pos')}
                className={`rounded-[9px] px-4 py-2 text-xs sm:text-sm font-semibold transition-all ${
                  workflowTab === 'pos'
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Counter POS Sales (20%)
              </button>
            </div>
          </div>

          {/* Steps Grid */}
          <motion.div
            key={workflowTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className={`mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 ${
              workflowTab === 'orders' ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
            }`}
          >
            {(workflowTab === 'orders' ? CUSTOMER_ORDER_STEPS : POS_STEPS).map((step) => (
              <div key={step.num} className="card p-5 flex items-start gap-3.5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${
                    workflowTab === 'orders' ? 'bg-[#172B4D]' : 'bg-[#2563EB]'
                  }`}
                >
                  {step.num}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#172B4D]">{step.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{step.desc}</p>
                </div>
              </div>
            ))}
          </motion.div>

          <div className="mt-8 text-center">
            <Link
              to={workflowTab === 'orders' ? '/orders' : '/pos'}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
            >
              {workflowTab === 'orders'
                ? 'Try the Customer Orders module'
                : 'Open the POS Counter screen'}{' '}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Core Modules Grid */}
      <section id="modules" className="border-t border-slate-200/80 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-10">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
                All-in-One Modules
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#172B4D] sm:text-4xl">
                Every tool your showroom & warehouse need
              </h2>
            </div>
            <Link to="/dashboard" className="btn-outline self-start sm:self-auto text-xs sm:text-sm">
              Explore Full App <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.title}
                  to={mod.to}
                  className="card group p-6 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1.5 hover:scale-[1.015] hover:shadow-elevated hover:border-[#2563EB]/30"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-[10px] transition-all duration-200 group-hover:scale-105 ${mod.tone}`}
                      >
                        <Icon className="h-5 w-5 transition-colors duration-200" />
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        {mod.badge}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#172B4D] group-hover:text-[#2563EB] transition-colors">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{mod.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                    Open module <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Preview Strip: Barcode + Visual Inventory */}
      <section id="preview" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-8 lg:grid-cols-2 items-center">
          <div className="space-y-5">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Barcode & Inventory Control
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-[#172B4D] sm:text-4xl">
              Scan shipments in. Print clean retail labels in one click.
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Keep total, reserved, and available stock crystal clear. When a supplier shipment
              arrives partially, receive only what landed — pending quantities and barcode labels
              stay organized automatically.
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {[
                'Partial & full goods receiving against supplier POs',
                'Deterministic CODE128-style barcode generation & print preview',
                'Reserved stock protection for advance customer orders',
                'Instant deduction on every completed POS counter sale',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link to="/receiving" className="btn-primary">
                <ScanBarcode className="h-4 w-4" /> Try Goods Receiving
              </Link>
              <Link to="/inventory" className="btn-outline">
                <Printer className="h-4 w-4" /> View Barcode Labels
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="card p-5 flex flex-col items-center text-center">
              <ProductVisual type="mattress" accent="#2563EB" className="h-24 w-32 mb-4" />
              <p className="text-sm font-bold text-[#172B4D]">CloudRest Hybrid Mattress</p>
              <p className="text-xs text-slate-500 mt-0.5">Queen (60" × 80") · SKU: MAT-CRH-QN</p>
              <div className="mt-4 w-full flex justify-center">
                <BarcodeSVG value="890101442190" height={40} />
              </div>
              <p className="mt-2 text-lg font-extrabold text-[#172B4D]">$899.00</p>
            </div>

            <div className="space-y-4">
              <div className="card p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-blue-50 text-[#2563EB]">
                    <Layers className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Reserved vs Available</p>
                    <p className="text-base font-bold text-[#172B4D]">14 Total · 5 Reserved · 9 Avail</p>
                  </div>
                </div>
              </div>
              <div className="card p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-emerald-50 text-[#16A34A]">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Advance & Balance Tracking</p>
                    <p className="text-base font-bold text-[#172B4D]">Zero missed payments</p>
                  </div>
                </div>
              </div>
              <div className="card p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-amber-50 text-[#F59E0B]">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Delivery Reminders</p>
                    <p className="text-base font-bold text-[#172B4D]">Track driver ETA & notes</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why SlumberFlow */}
      <section id="benefits" className="border-t border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: 'Zero Overselling',
                desc: 'Advance customer orders reserve inventory separately from walk-in POS stock so your showroom always promises accurate delivery dates.',
              },
              {
                icon: Sparkles,
                title: 'Clean, Fast Interface',
                desc: 'Built with a calm navy-and-white SaaS design system, subtle Framer Motion feedback, and full mobile responsiveness.',
              },
              {
                icon: CreditCard,
                title: 'Ready for Your Team',
                desc: 'Start with a single owner login and add Sales Staff, Store Managers, or Warehouse roles whenever your business expands.',
              },
            ].map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="rounded-[14px] border border-slate-200/80 bg-[#F8FAFC] p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#172B4D] text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#172B4D]">{b.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{b.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[20px] bg-[#172B4D] px-6 py-12 text-center text-white shadow-elevated sm:px-12 sm:py-16">
            <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
              Explore the full SlumberFlow retail dashboard
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-blue-100/85 sm:text-base">
              Pre-loaded with realistic mattresses, bed bases, pillows, customer orders, supplier POs,
              and POS sales. Everything persists right in your browser.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/dashboard"
                className="btn-secondary px-6 py-3 text-sm sm:text-base"
              >
                Open Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/pos"
                className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-white/25 bg-white/10 px-6 py-3 text-sm font-medium text-white transition-all hover:bg-white/20 sm:text-base"
              >
                Launch POS Counter
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#172B4D] text-white">
              <BedDouble className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#172B4D]">SlumberFlow Bedding Co.</p>
              <p className="text-[11px] text-slate-500">
                420 Harborview Retail Park, Portland, OR
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500">
            <span>hello@slumberflow.demo</span>
            <span>+1 (555) 284-9100</span>
            <span>© {new Date().getFullYear()} SlumberFlow Bedding Co.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
