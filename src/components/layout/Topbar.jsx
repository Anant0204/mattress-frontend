import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Menu,
  Search,
  Bell,
  Plus,
  ChevronRight,
  ChevronDown,
  ClipboardList,
  ShoppingCart,
  Package,
  FileSpreadsheet,
  ScanBarcode,
  Settings,
  AlertTriangle,
  Truck,
  CreditCard,
  LogOut,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';

const ROUTE_META = {
  '/dashboard': { title: 'Dashboard', breadcrumb: ['Home', 'Dashboard'] },
  '/orders': { title: 'Customer Orders', breadcrumb: ['Home', 'Customer Orders'] },
  '/pos': { title: 'POS / Counter Sales', breadcrumb: ['Home', 'POS Billing'] },
  '/inventory': { title: 'Products & Inventory', breadcrumb: ['Home', 'Inventory'] },
  '/purchases': { title: 'Purchase Orders', breadcrumb: ['Home', 'Purchases'] },
  '/suppliers': { title: 'Suppliers', breadcrumb: ['Home', 'Suppliers'] },
  '/receiving': { title: 'Goods Receiving & Barcode', breadcrumb: ['Home', 'Goods Receiving'] },
  '/deliveries': { title: 'Deliveries', breadcrumb: ['Home', 'Deliveries'] },
  '/reports': { title: 'Payments & Reports', breadcrumb: ['Home', 'Reports'] },
  '/settings': { title: 'Settings', breadcrumb: ['Home', 'Settings'] },
};

export default function Topbar({ onOpenMobile }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { orders, products, suppliers, settings } = useApp();
  const { addToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const quickRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (quickRef.current && !quickRef.current.contains(e.target)) setQuickOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const meta = useMemo(() => {
    if (location.pathname.startsWith('/orders/')) {
      const id = location.pathname.split('/')[2];
      return { title: `Order ${id}`, breadcrumb: ['Home', 'Customer Orders', id] };
    }
    if (location.pathname.startsWith('/deliveries/')) {
      const id = location.pathname.split('/')[2];
      return { title: `Delivery ${id}`, breadcrumb: ['Home', 'Deliveries', id] };
    }
    return ROUTE_META[location.pathname] || { title: 'Dashboard', breadcrumb: ['Home'] };
  }, [location.pathname]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    orders
      .filter((o) => o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((o) =>
        results.push({ type: 'Order', label: `${o.id} — ${o.customerName}`, sub: o.status, to: `/orders/${o.id}` })
      );
    products
      .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.barcode.includes(q))
      .slice(0, 3)
      .forEach((p) =>
        results.push({ type: 'Product', label: p.name, sub: `SKU: ${p.sku}`, to: `/inventory?search=${encodeURIComponent(p.sku)}` })
      );
    suppliers
      .filter((s) => s.name.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((s) => results.push({ type: 'Supplier', label: s.name, sub: s.contactPerson, to: '/suppliers' }));
    return results;
  }, [searchQuery, orders, products, suppliers]);

  const lowStockCount = products.filter((p) => p.totalStock - p.reservedStock <= p.lowStockThreshold).length;
  const pendingBalanceOrders = orders.filter((o) => o.totalAmount - o.advancePaid > 0).length;
  const upcomingDeliveriesCount = orders.filter((o) => o.deliveryStatus !== 'Delivered').length;

  const notifications = [
    ...(lowStockCount > 0
      ? [
          {
            id: 'n1',
            icon: AlertTriangle,
            tone: 'text-amber-600 bg-amber-50',
            title: `${lowStockCount} low stock product${lowStockCount > 1 ? 's' : ''}`,
            desc: 'Review inventory and raise purchase orders.',
            to: '/inventory',
          },
        ]
      : []),
    {
      id: 'n2',
      icon: Truck,
      tone: 'text-blue-600 bg-blue-50',
      title: `${upcomingDeliveriesCount} active customer deliveries`,
      desc: 'Track schedules and remaining balances.',
      to: '/deliveries',
    },
    {
      id: 'n3',
      icon: CreditCard,
      tone: 'text-emerald-600 bg-emerald-50',
      title: `${pendingBalanceOrders} orders with pending balance`,
      desc: 'Follow up for final payments upon delivery.',
      to: '/orders',
    },
  ];

  const primaryUser = settings?.users?.[0] || {
    name: 'David Mercer',
    email: 'david.mercer@slumberflow.demo',
    role: 'Store Owner',
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm px-4 sm:px-6 no-print">
      {/* Left: Mobile Menu Button */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Right: Search, Quick Action, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Global Search */}
        <div ref={searchRef} className="relative hidden md:block w-60 lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search orders, SKUs, barcode..."
            className="w-full rounded-[10px] border border-slate-200 bg-slate-50/80 py-1.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
          />
          <AnimatePresence>
            {searchOpen && searchQuery.trim() && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-80 rounded-[12px] border border-slate-200 bg-white p-1.5 shadow-elevated z-40"
              >
                {searchResults.length > 0 ? (
                  searchResults.map((res, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        navigate(res.to);
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-[8px] px-3 py-2 text-left hover:bg-slate-50 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">{res.label}</p>
                        <p className="truncate text-[11px] text-slate-500">{res.sub}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {res.type}
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="px-3 py-4 text-center text-xs text-slate-500">No matches found for "{searchQuery}"</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Quick Action Dropdown */}
        <div ref={quickRef} className="relative">
          <button
            type="button"
            onClick={() => setQuickOpen((o) => !o)}
            className="btn-secondary !px-3 !py-1.5 sm:!px-3.5 text-xs sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Quick Action</span>
          </button>
          <AnimatePresence>
            {quickOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-56 rounded-[12px] border border-slate-200 bg-white p-1.5 shadow-elevated z-40"
              >
                {[
                  { label: 'Create Customer Order', icon: ClipboardList, to: '/orders?new=1' },
                  { label: 'New POS Sale', icon: ShoppingCart, to: '/pos' },
                  { label: 'Add Product', icon: Package, to: '/inventory?new=1' },
                  { label: 'Create Purchase Order', icon: FileSpreadsheet, to: '/purchases?new=1' },
                  { label: 'Receive Goods', icon: ScanBarcode, to: '/receiving' },
                ].map((act) => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.label}
                      type="button"
                      onClick={() => {
                        setQuickOpen(false);
                        navigate(act.to);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-[#2563EB] transition-colors"
                    >
                      <Icon className="h-4 w-4" />
                      <span>{act.label}</span>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            className="relative rounded-[10px] border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {notifications.length > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#DC2626] ring-2 ring-white" />
            )}
          </button>
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-80 rounded-[12px] border border-slate-200 bg-white p-2 shadow-elevated z-40"
              >
                <div className="flex items-center justify-between px-2.5 py-2 border-b border-slate-100">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Notifications</p>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB]">
                    {notifications.length} active
                  </span>
                </div>
                <div className="mt-1 space-y-1">
                  {notifications.map((n) => {
                    const Icon = n.icon;
                    return (
                      <Link
                        key={n.id}
                        to={n.to}
                        onClick={() => setNotifOpen(false)}
                        className="flex items-start gap-3 rounded-[8px] p-2.5 hover:bg-slate-50 transition-colors"
                      >
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${n.tone}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{n.desc}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((o) => !o)}
            className="flex items-center gap-2 rounded-[10px] border border-slate-200 bg-white px-2 py-1.5 transition-colors hover:bg-slate-50"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#172B4D] text-xs font-bold text-white">
              {primaryUser.name
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')}
            </div>
            <div className="hidden xl:block text-left leading-tight pr-1">
              <p className="text-xs font-semibold text-slate-800">{primaryUser.name}</p>
              <p className="text-[10px] text-slate-500">{primaryUser.role}</p>
            </div>
            <ChevronDown className="hidden xl:block h-3.5 w-3.5 text-slate-400" />
          </button>
          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-56 rounded-[12px] border border-slate-200 bg-white p-1.5 shadow-elevated z-40"
              >
                <div className="px-3 py-2 border-b border-slate-100">
                  <p className="text-sm font-semibold text-[#172B4D] truncate">{primaryUser.name}</p>
                  <p className="text-xs text-slate-500 truncate">{primaryUser.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings');
                  }}
                  className="mt-1 flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <Settings className="h-4 w-4 text-slate-500" />
                  Store Settings
                </button>
                <div className="my-1 border-t border-slate-100" />
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    localStorage.removeItem('slumberflow_demo_auth');
                    addToast('You have been logged out.', 'info', 'Logged Out');
                    navigate('/');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-sm font-medium text-[#DC2626] hover:bg-red-50 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
