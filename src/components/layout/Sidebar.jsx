import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ClipboardList,
  ShoppingCart,
  Package,
  FileSpreadsheet,
  Truck,
  ScanBarcode,
  MapPin,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  BedDouble,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/orders', label: 'Customer Orders', icon: ClipboardList, badgeKey: 'orders' },
  { to: '/pos', label: 'POS / Counter Sales', icon: ShoppingCart },
  { to: '/inventory', label: 'Products & Inventory', icon: Package, badgeKey: 'lowStock' },
  { to: '/purchases', label: 'Purchases', icon: FileSpreadsheet },
  { to: '/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/receiving', label: 'Goods Receiving', icon: ScanBarcode, badgeKey: 'receiving' },
  { to: '/deliveries', label: 'Deliveries', icon: MapPin, badgeKey: 'deliveries' },
  { to: '/reports', label: 'Payments & Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { orders, products, purchaseOrders, settings } = useApp();
  const location = useLocation();

  const badges = {
    orders: orders.filter((o) => !['Completed', 'Fully Paid'].includes(o.status)).length,
    lowStock: products.filter((p) => p.totalStock - p.reservedStock <= p.lowStockThreshold).length,
    receiving: purchaseOrders.filter((po) => ['Sent', 'Partially Received'].includes(po.status)).length,
    deliveries: orders.filter((o) => o.deliveryStatus !== 'Delivered').length,
  };

  const renderNavContent = (isMobile = false) => {
    const isNarrow = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col bg-[#172B4D] text-slate-200 select-none">
        {/* Brand Header */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-white/10 ${
            isNarrow ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <NavLink to="/" className="flex items-center gap-2.5 min-w-0" title="Back to landing page">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#2563EB] text-white shadow-sm">
              <BedDouble className="h-5 w-5" />
            </div>
            {!isNarrow && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold tracking-tight text-white">
                  SlumberFlow
                </p>
                <p className="truncate text-[10px] font-medium text-blue-200/80">
                  Retail Management
                </p>
              </div>
            )}
          </NavLink>
          {isMobile && (
            <button
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-1">
          {!isNarrow && (
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-blue-200/50">
              Main Menu
            </p>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            const badgeCount = item.badgeKey ? badges[item.badgeKey] : 0;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => isMobile && setMobileOpen(false)}
                title={isNarrow ? item.label : undefined}
                className={`group relative flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                } ${isNarrow ? 'justify-center px-2' : ''}`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    isActive ? 'text-white' : 'text-blue-200/75 group-hover:text-white'
                  }`}
                />
                {!isNarrow && (
                  <>
                    <span className="flex-1 truncate">{item.label}</span>
                    {badgeCount > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : item.badgeKey === 'lowStock'
                            ? 'bg-amber-400/20 text-amber-200'
                            : 'bg-white/12 text-blue-100'
                        }`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </>
                )}
                {isNarrow && badgeCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-400" />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Store Card / Collapse Button */}
        <div className="shrink-0 border-t border-white/10 p-3 space-y-2">
          {!isNarrow && (
            <div className="rounded-[10px] bg-white/5 border border-white/10 px-3 py-2.5">
              <p className="text-xs font-semibold text-white truncate">
                {settings?.storeName || 'SlumberFlow Bedding Co.'}
              </p>
              <p className="text-[11px] text-blue-200/70 mt-0.5">
                80% Orders · 20% Counter POS
              </p>
            </div>
          )}
          {!isMobile && (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="flex w-full items-center justify-center gap-2 rounded-[10px] py-2 text-xs font-medium text-blue-200/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <>
                  <ChevronLeft className="h-4 w-4" />
                  <span>Collapse Sidebar</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 76 : 256 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="hidden lg:block shrink-0 sticky top-0 h-screen z-30 border-r border-slate-200/80 overflow-hidden"
      >
        {renderNavContent(false)}
      </motion.aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#0B1528]/50 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 h-full w-64 shadow-elevated"
            >
              {renderNavContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
