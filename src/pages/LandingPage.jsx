import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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

gsap.registerPlugin(ScrollTrigger);

const NAV_LINKS = [
  { label: 'Showroom', href: '#collections' },
  { label: 'Workflow', href: '#workflow' },
  { label: 'Modules', href: '#modules' },
  { label: 'Inventory', href: '#preview' },
];

const MARQUEE_ITEMS = [
  'Orthopedic Mattresses',
  'Pocket Coil Hybrids',
  'Upholstered Divan Bases',
  'Adjustable Electric Frames',
  'Cooling Gel Pillows',
  'Organic Sateen Sheets',
  'Barcode Receiving',
  'Advance Order Tracking',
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
  const rootRef = useRef(null);
  const heroBgRef = useRef(null);
  const [workflowTab, setWorkflowTab] = useState('orders');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Smooth top scroll progress bar via Framer Motion
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  // GSAP ScrollTrigger animations
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // Subtle parallax on hero bedroom photography
        if (heroBgRef.current) {
          gsap.to(heroBgRef.current, {
            yPercent: 16,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: heroBgRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          });
        }

        // Scroll-triggered reveal for editorial sections
        gsap.utils.toArray('.gsap-reveal').forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 34 },
            {
              opacity: 1,
              y: 0,
              duration: 0.72,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 84%',
                once: true,
              },
            }
          );
        });

        // Staggered reveal for photo gallery cards
        gsap.fromTo(
          '.gsap-photo-card',
          { opacity: 0, y: 40, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.75,
            stagger: 0.14,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '#collections',
              start: 'top 76%',
              once: true,
            },
          }
        );

        // Staggered reveal for module cards
        gsap.fromTo(
          '.gsap-module-card',
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.58,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '#modules',
              start: 'top 78%',
              once: true,
            },
          }
        );

        // Subtle zoom-in parallax on feature image
        gsap.fromTo(
          '.gsap-feature-img',
          { scale: 1.08, y: 24 },
          {
            scale: 1,
            y: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: '#preview',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
            },
          }
        );

        // Dashboard mockup subtle entrance scale
        gsap.fromTo(
          '.gsap-mockup',
          { y: 30, scale: 0.97 },
          {
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.gsap-mockup',
              start: 'top 88%',
              once: true,
            },
          }
        );
      }, rootRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={rootRef} className="min-h-screen bg-[#F8FAFC] text-[#0F172A] overflow-x-hidden">
      {/* Scroll Progress Indicator */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 z-50 h-[3px] origin-left bg-[#2563EB]"
      />

      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#172B4D] text-white shadow-sm transition-transform group-hover:scale-105">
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

      {/* Hero Section with Full-Bleed Bedroom Photography + Parallax */}
      <section className="relative overflow-hidden bg-[#0B1528] text-white">
        <div ref={heroBgRef} className="absolute inset-0 h-[115%] w-full -top-[6%]">
          <img
            src="/images/hero-bedroom.jpg"
            alt="Luxury orthopedic mattress on a midnight navy upholstered bed base"
            className="h-full w-full object-cover object-center opacity-55"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B1528]/80 via-[#172B4D]/65 to-[#F8FAFC]" />

        <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-28 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-blue-100 backdrop-blur-md"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Modern Retail Platform for Mattresses, Bed Bases & Bedding
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[56px] sm:leading-[1.08]"
            >
              Crafted for comfort.{' '}
              <span className="text-blue-300">Built to run your store.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-blue-100/90 sm:text-lg"
            >
              Manage advance-booked customer orders, fast counter POS billing, supplier purchase
              orders, barcode goods receiving, and final delivery balances — all in one sleek
              retail dashboard.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <Link
                to="/dashboard"
                className="btn-secondary px-6 py-3 text-sm sm:text-base shadow-elevated"
              >
                Launch Live Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white/20 sm:text-base"
              >
                Sign In with Demo
              </Link>
            </motion.div>
          </div>

          {/* Modern Floating 3-Panel Hero Showcase */}
          <div className="gsap-mockup mx-auto mt-14 max-w-6xl grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
            {/* Left: Live Revenue Mix Bars Card */}
            <div className="lg:col-span-4 rounded-[18px] border border-white/60 bg-white/95 p-5 shadow-elevated backdrop-blur-xl flex flex-col justify-between text-[#0F172A]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Revenue Mix
                  </p>
                  <p className="mt-1 text-2xl font-extrabold tracking-tight text-[#172B4D]">
                    $73,210
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 text-[10px] font-semibold text-[#16A34A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A] animate-pulse" />
                  Live
                </span>
              </div>

              <div className="mt-5 flex h-28 items-end gap-2.5">
                {[
                  { m: 'Jul', a: ['55%', '78%', '48%', '68%', '55%'], b: ['20%', '34%', '24%', '18%', '20%'], d: 3.4 },
                  { m: 'Aug', a: ['66%', '46%', '82%', '60%', '66%'], b: ['24%', '40%', '22%', '30%', '24%'], d: 3.8 },
                  { m: 'Sep', a: ['60%', '84%', '52%', '72%', '60%'], b: ['22%', '30%', '42%', '24%', '22%'], d: 3.2 },
                  { m: 'Oct', a: ['74%', '54%', '88%', '64%', '74%'], b: ['26%', '42%', '26%', '34%', '26%'], d: 3.6 },
                  { m: 'Nov', a: ['86%', '62%', '94%', '72%', '86%'], b: ['30%', '46%', '22%', '36%', '30%'], d: 4.0 },
                  { m: 'Dec', a: ['96%', '70%', '88%', '98%', '96%'], b: ['34%', '50%', '30%', '44%', '34%'], d: 3.5 },
                ].map((bar, idx) => (
                  <div key={bar.m} className="flex-1 flex flex-col items-center gap-1.5">
                    <div className="w-full flex items-end justify-center gap-1 h-24">
                      <motion.div
                        className="w-2.5 rounded-t-md bg-[#172B4D]"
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
                        className="w-2.5 rounded-t-md bg-[#2563EB]"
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

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#172B4D]" /> Orders (80%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#2563EB]" /> POS (20%)
                </span>
              </div>
            </div>

            {/* Center: Clean Editorial Showroom Image Card */}
            <div className="lg:col-span-4 relative overflow-hidden rounded-[18px] border border-white/40 shadow-elevated min-h-[240px] group">
              <img
                src="/images/hero-bedroom.jpg"
                alt="SlumberFlow luxury mattress display"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528]/85 via-[#0B1528]/20 to-transparent" />
              <div className="relative flex h-full flex-col justify-between p-5 text-white">
                <div className="flex justify-between items-center">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-md">
                    Bedding Retail OS
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 backdrop-blur-md hover:bg-white/25 transition-colors"
                    aria-label="Open dashboard"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
                <div>
                  <p className="text-xs text-blue-200 font-medium">Available Inventory</p>
                  <p className="text-2xl font-extrabold tracking-tight">122 Ready Units</p>
                  <p className="mt-0.5 text-[11px] text-blue-100/80">
                    Mattresses · Bed Bases · Pillows · Linens
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Live Order Progress Card */}
            <div className="lg:col-span-4 rounded-[18px] border border-white/60 bg-white/95 p-5 shadow-elevated backdrop-blur-xl flex flex-col justify-between text-[#0F172A]">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <ProductVisual type="mattress" accent="#2563EB" className="h-11 w-12 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-[#172B4D]">ORD-1041 · Bennett</p>
                    <p className="text-[11px] text-slate-500">King Hybrid + Adjustable Base</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-sky-50 border border-sky-200 px-2.5 py-0.5 text-[10px] font-semibold text-sky-700">
                  Ready
                </span>
              </div>

              <div className="my-5 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-slate-500">Order Progress</span>
                  <span className="text-[#2563EB]">Stage 4 of 7</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <motion.div
                    initial={{ width: '15%' }}
                    animate={{ width: ['52%', '74%', '52%'] }}
                    transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-[#172B4D] to-[#2563EB]"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Booked</span>
                  <span>Advance</span>
                  <span>Received</span>
                  <span>Delivery</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-[12px] bg-slate-50 border border-slate-100 p-3 text-center">
                <div>
                  <p className="text-[10px] font-medium text-slate-400">Total</p>
                  <p className="text-xs font-bold text-[#172B4D]">$2,398</p>
                </div>
                <div className="border-x border-slate-200">
                  <p className="text-[10px] font-medium text-slate-400">Advance</p>
                  <p className="text-xs font-bold text-[#16A34A]">$1,000</p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-slate-400">Balance</p>
                  <p className="text-xs font-bold text-amber-600">$1,398</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Smooth Infinite Category Marquee */}
      <div className="overflow-hidden border-y border-slate-200/80 bg-white py-3.5">
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          className="flex w-max items-center gap-10 whitespace-nowrap"
        >
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-500"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
              {item}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Editorial Showroom & Product Photography Bento */}
      <section id="collections" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="gsap-reveal mx-auto max-w-2xl text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Made for Bedding Retail
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#172B4D] sm:text-4xl">
              From showroom floor to customer bedroom
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Whether you sell custom pocket-coil mattresses, upholstered bed bases, or crisp
              sateen linen sets — every SKU stays organized and ready to bill.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Large Showroom Card */}
            <Link
              to="/pos"
              className="gsap-photo-card group relative overflow-hidden rounded-[18px] bg-[#172B4D] shadow-card lg:col-span-7 min-h-[320px] sm:min-h-[380px] flex items-end"
            >
              <img
                src="/images/bedding-showroom.jpg"
                alt="Modern luxury mattress and bedding retail showroom"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528]/90 via-[#0B1528]/35 to-transparent" />
              <div className="relative p-6 sm:p-8 text-white">
                <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold backdrop-blur-md">
                  Showroom & POS Billing
                </span>
                <h3 className="mt-3 text-xl font-bold sm:text-2xl">
                  Built for fast counter checkout
                </h3>
                <p className="mt-1.5 max-w-md text-xs sm:text-sm text-blue-100/90">
                  Scan barcodes, apply showroom discounts, accept cash or card, and print receipts
                  in seconds while keeping inventory synced.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 group-hover:text-white transition-colors">
                  Explore POS Screen <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>

            {/* Right Stack: Mattress Cutaway + Pillows & Linen */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-1 lg:col-span-5">
              <Link
                to="/inventory"
                className="gsap-photo-card group relative overflow-hidden rounded-[18px] bg-slate-900 shadow-card min-h-[210px] flex items-end"
              >
                <img
                  src="/images/mattress-layers.jpg"
                  alt="Hybrid mattress cutaway layers showing foam and pocket coils"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528]/85 via-[#0B1528]/30 to-transparent" />
                <div className="relative p-5 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-blue-300">
                    Mattresses & Bases
                  </span>
                  <h3 className="mt-1 text-base font-bold">
                    Size, firmness & reserved stock tracking
                  </h3>
                </div>
              </Link>

              <Link
                to="/orders"
                className="gsap-photo-card group relative overflow-hidden rounded-[18px] bg-slate-900 shadow-card min-h-[210px] flex items-end"
              >
                <img
                  src="/images/pillows-linen.jpg"
                  alt="Luxury white loft pillows, sateen sheets and grey duvet"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528]/85 via-[#0B1528]/30 to-transparent" />
                <div className="relative p-5 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                    Pillows & Accessories
                  </span>
                  <h3 className="mt-1 text-base font-bold">
                    Bundle linens & toppers into any order
                  </h3>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="border-y border-slate-200/80 bg-white py-10">
        <div className="gsap-reveal mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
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
          <div className="gsap-reveal mx-auto max-w-2xl text-center">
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
              <div
                key={step.num}
                className="card p-5 flex items-start gap-3.5 transition-all duration-200 hover:-translate-y-1 hover:shadow-card"
              >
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

      {/* Core Modules Grid (with Hover Popup & Icon Color Change) */}
      <section id="modules" className="border-t border-slate-200/80 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="gsap-reveal flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-10">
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
                  className="gsap-module-card card group p-6 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1.5 hover:scale-[1.015] hover:shadow-elevated hover:border-[#2563EB]/30"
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
                    Open module{' '}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Preview Strip: Mattress Photo + Barcode Label */}
      <section id="preview" className="py-16 sm:py-24 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-2 items-center">
          <div className="gsap-reveal space-y-5">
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

          <div className="relative">
            <div className="overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-elevated">
              <img
                src="/images/mattress-layers.jpg"
                alt="Luxury hybrid mattress cutaway layers"
                className="gsap-feature-img h-64 sm:h-80 w-full object-cover"
              />
            </div>

            {/* Floating Barcode Label Card */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45 }}
              className="mt-4 sm:mt-0 sm:absolute sm:-bottom-8 sm:-left-6 sm:w-64 rounded-[14px] border border-slate-200 bg-white p-4 shadow-elevated text-center"
            >
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#172B4D]">
                SlumberFlow Bedding Co.
              </p>
              <p className="mt-0.5 text-xs font-semibold text-slate-800">
                CloudRest Hybrid · Queen
              </p>
              <div className="mt-2 flex justify-center">
                <BarcodeSVG value="890101442190" height={34} />
              </div>
              <p className="mt-1 text-base font-extrabold text-[#172B4D]">$899.00</p>
            </motion.div>

            {/* Floating Stock Pill */}
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="hidden sm:flex items-center gap-2.5 absolute -top-5 -right-4 rounded-[12px] border border-slate-200 bg-white px-4 py-2.5 shadow-elevated"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#16A34A]">
                <Layers className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-semibold uppercase text-slate-400">Stock Sync</p>
                <p className="text-xs font-bold text-[#172B4D]">14 Total · 5 Reserved</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Why SlumberFlow */}
      <section id="benefits" className="border-t border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="gsap-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
                desc: 'Built with a calm navy-and-white SaaS design system, subtle scroll choreography, and full mobile responsiveness.',
              },
              {
                icon: CreditCard,
                title: 'Ready for Your Team',
                desc: 'Start with a single owner login and add Sales Staff, Store Managers, or Warehouse roles whenever your business expands.',
              },
            ].map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="rounded-[14px] border border-slate-200/80 bg-[#F8FAFC] p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-card"
                >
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

      {/* Final CTA Banner with Subtle Photo Backdrop */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="gsap-reveal relative overflow-hidden rounded-[22px] bg-[#172B4D] px-6 py-14 text-center text-white shadow-elevated sm:px-12 sm:py-20">
            <img
              src="/images/pillows-linen.jpg"
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B1528]/90 via-[#172B4D]/80 to-[#0B1528]/90" />
            <div className="relative">
              <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
                Explore the full SlumberFlow retail dashboard
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-blue-100/85 sm:text-base">
                Pre-loaded with realistic mattresses, bed bases, pillows, customer orders, supplier
                POs, and POS sales. Everything persists right in your browser.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link to="/dashboard" className="btn-secondary px-6 py-3 text-sm sm:text-base">
                  Open Dashboard <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-white/25 bg-white/10 px-6 py-3 text-sm font-medium text-white backdrop-blur-sm transition-all hover:bg-white/20 sm:text-base"
                >
                  Login with Demo
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer — Company Demo Details Only */}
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
