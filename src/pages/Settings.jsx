import React, { useState } from 'react';
import {
  Store,
  Globe,
  CreditCard,
  QrCode,
  Users,
  Bell,
  ShieldCheck,
  Plus,
  Trash2,
  Save,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { PageTransition } from '../components/ui/PageTransition';

const TABS = [
  { key: 'store', label: 'Store Profile', icon: Store },
  { key: 'regional', label: 'Currency & Regional', icon: Globe },
  { key: 'payments', label: 'Payment Methods', icon: CreditCard },
  { key: 'barcode', label: 'Barcode Settings', icon: QrCode },
  { key: 'users', label: 'Users & Roles', icon: Users },
  { key: 'notifications', label: 'Notifications', icon: Bell },
];

export default function Settings() {
  const { settings, updateSettings, addUser, removeUser, resetDemoData } = useApp();
  const { addToast } = useToast();

  const [tab, setTab] = useState('store');
  const [form, setForm] = useState(settings);
  const [userModal, setUserModal] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Sales Staff' });

  const handleSave = (e) => {
    e?.preventDefault();
    updateSettings(form);
    addToast('Store settings saved to local storage.', 'success', 'Settings Saved');
  };

  const handleTogglePayment = (id) => {
    const updated = form.paymentMethods.map((m) =>
      m.id === id ? { ...m, enabled: !m.enabled } : m
    );
    setForm({ ...form, paymentMethods: updated });
    updateSettings({ paymentMethods: updated });
    addToast('Payment method preference updated.', 'info');
  };

  const handleToggleNotif = (key) => {
    const updated = { ...form.notifications, [key]: !form.notifications[key] };
    setForm({ ...form, notifications: updated });
    updateSettings({ notifications: updated });
  };

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newUser.name.trim() || !newUser.email.trim()) {
      addToast('Name and email are required.', 'error');
      return;
    }
    const permMap = {
      'Store Owner': ['All Modules', 'Settings', 'Payments', 'Inventory', 'POS'],
      'Store Manager': ['Orders', 'Inventory', 'Purchases', 'Deliveries', 'POS'],
      'Sales Staff': ['Customer Orders', 'POS', 'Deliveries'],
      'Warehouse Staff': ['Inventory', 'Goods Receiving', 'Barcode'],
    };
    addUser({
      ...newUser,
      permissions: permMap[newUser.role] || ['POS'],
    });
    setNewUser({ name: '', email: '', role: 'Sales Staff' });
    setUserModal(false);
    addToast(`${newUser.name} added to team.`, 'success', 'Employee Added');
  };

  return (
    <PageTransition className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#172B4D]">Settings</h2>
          <p className="text-sm text-slate-500">
            Configure your bedding store profile, currency, barcode labels, notifications & team access.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              addToast('All demo data has been reset.', 'info', 'Demo Reset');
            }}
            className="btn-outline text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
          </button>
          <button type="button" onClick={handleSave} className="btn-primary text-xs">
            <Save className="h-3.5 w-3.5" /> Save Settings
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Sidebar Tabs */}
        <div className="card p-2 lg:col-span-3 flex lg:flex-col gap-1 overflow-x-auto">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`flex items-center gap-2.5 whitespace-nowrap rounded-[9px] px-3 py-2.5 text-sm font-medium transition-colors text-left ${
                  active
                    ? 'bg-[#172B4D] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Panel */}
        <div className="card p-5 sm:p-6 lg:col-span-9">
          {tab === 'store' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-[#172B4D]">Store Profile</h3>
                <p className="text-xs text-slate-500">Shown on printed receipts and barcode labels.</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Store Name</label>
                  <input
                    type="text"
                    value={form.storeName}
                    onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Tagline</label>
                  <input
                    type="text"
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Phone Number</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Support Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-text">Store Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-text">Receipt Footer Note</label>
                  <textarea
                    rows={2}
                    value={form.receiptFooter}
                    onChange={(e) => setForm({ ...form, receiptFooter: e.target.value })}
                    className="input-field resize-none"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'regional' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-[#172B4D]">Currency & Regional Settings</h3>
                <p className="text-xs text-slate-500">Applies globally across orders, POS, reports and labels.</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Currency</label>
                  <select
                    value={form.currency}
                    onChange={(e) => setForm({ ...form, currency: e.target.value })}
                    className="input-field"
                  >
                    <option value="USD">USD ($) — US Dollar</option>
                    <option value="GBP">GBP (£) — British Pound</option>
                    <option value="EUR">EUR (€) — Euro</option>
                    <option value="AUD">AUD (A$) — Australian Dollar</option>
                    <option value="INR">INR (₹) — Indian Rupee</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Default Tax Rate (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="30"
                    value={form.taxRate}
                    onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Date Format</label>
                  <select
                    value={form.dateFormat}
                    onChange={(e) => setForm({ ...form, dateFormat: e.target.value })}
                    className="input-field"
                  >
                    <option value="MMM DD, YYYY">MMM DD, YYYY</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Timezone</label>
                  <input
                    type="text"
                    value={form.timezone}
                    onChange={(e) => setForm({ ...form, timezone: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'payments' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-[#172B4D]">Payment Methods</h3>
                <p className="text-xs text-slate-500">
                  Enable or disable accepted payment methods (UI prototype only — no live payment processing).
                </p>
              </div>
              <div className="divide-y divide-slate-100">
                {form.paymentMethods.map((m) => (
                  <div key={m.id} className="flex items-center justify-between py-3.5">
                    <div>
                      <p className="text-sm font-semibold text-[#172B4D]">{m.name}</p>
                      <p className="text-xs text-slate-500">Available in Customer Orders & POS billing</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTogglePayment(m.id)}
                      className={`relative h-6 w-11 rounded-full transition-colors ${
                        m.enabled ? 'bg-[#2563EB]' : 'bg-slate-200'
                      }`}
                    >
                      <span
                        className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          m.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'barcode' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-[#172B4D]">Barcode Settings</h3>
                <p className="text-xs text-slate-500">Customize generated product barcode labels.</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Format</label>
                  <select
                    value={form.barcode.format}
                    onChange={(e) =>
                      setForm({ ...form, barcode: { ...form.barcode, format: e.target.value } })
                    }
                    className="input-field"
                  >
                    <option value="CODE128">CODE128</option>
                    <option value="EAN13">EAN-13</option>
                    <option value="UPC">UPC-A</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Label Size</label>
                  <select
                    value={form.barcode.labelSize}
                    onChange={(e) =>
                      setForm({ ...form, barcode: { ...form.barcode, labelSize: e.target.value } })
                    }
                    className="input-field"
                  >
                    <option value="50x30mm">50 × 30 mm (Standard)</option>
                    <option value="40x25mm">40 × 25 mm (Compact)</option>
                    <option value="70x40mm">70 × 40 mm (Large Carton)</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2.5 pt-2">
                {[
                  { key: 'showStoreName', label: 'Show Store Name on Label' },
                  { key: 'showSku', label: 'Show SKU & Size Variation' },
                  { key: 'showPrice', label: 'Show Retail Selling Price' },
                ].map((opt) => (
                  <label key={opt.key} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.barcode[opt.key]}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          barcode: { ...form.barcode, [opt.key]: e.target.checked },
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-[#172B4D]">User Management & Roles</h3>
                  <p className="text-xs text-slate-500">
                    Starts with 1 store owner account — add employees anytime as your team grows.
                  </p>
                </div>
                <button type="button" onClick={() => setUserModal(true)} className="btn-secondary text-xs">
                  <Plus className="h-3.5 w-3.5" /> Add Employee
                </button>
              </div>

              <div className="space-y-3">
                {settings.users.map((u) => (
                  <div
                    key={u.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#172B4D] text-xs font-bold text-white">
                        {u.name
                          .split(' ')
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join('')}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#172B4D]">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="navy">{u.role}</Badge>
                      <Badge variant="success">{u.status}</Badge>
                      {settings.users.length > 1 && u.id !== 'USR-1' && (
                        <button
                          type="button"
                          onClick={() => {
                            removeUser(u.id);
                            addToast(`Removed ${u.name}.`, 'info');
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-[10px] border border-blue-100 bg-blue-50/50 p-4 flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" />
                <div className="text-xs text-slate-700">
                  <p className="font-bold text-[#172B4D]">Role-Based Access Ready</p>
                  <p className="mt-0.5">
                    Permissions automatically adapt for Store Owner, Store Manager, Sales Staff, and Warehouse Staff.
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-[#172B4D]">Notification Preferences</h3>
                <p className="text-xs text-slate-500">Choose which alerts appear in your topbar notification feed.</p>
              </div>
              <div className="divide-y divide-slate-100">
                {[
                  { key: 'lowStock', title: 'Low Stock Alerts', desc: 'Notify when available units fall below threshold.' },
                  { key: 'newOrder', title: 'New Customer Orders', desc: 'Alert on newly created customer bookings.' },
                  { key: 'deliveryReminders', title: 'Delivery Reminders', desc: 'Upcoming scheduled customer drop-offs.' },
                  { key: 'paymentReceived', title: 'Payment Received', desc: 'Advance and final settlement confirmations.' },
                  { key: 'supplierUpdates', title: 'Supplier Updates', desc: 'Purchase order ETA and shipment updates.' },
                ].map((n) => (
                  <div key={n.key} className="flex items-center justify-between py-3.5">
                    <div>
                      <p className="text-sm font-semibold text-[#172B4D]">{n.title}</p>
                      <p className="text-xs text-slate-500">{n.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleNotif(n.key)}
                      className={`relative h-6 w-11 rounded-full transition-colors ${
                        form.notifications[n.key] ? 'bg-[#2563EB]' : 'bg-slate-200'
                      }`}
                    >
                      <span
                        className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          form.notifications[n.key] ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Employee Modal */}
      <Modal
        isOpen={userModal}
        onClose={() => setUserModal(false)}
        title="Add Employee Account"
        subtitle="Invite a staff member with assigned role permissions."
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setUserModal(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" form="add-user-form" className="btn-primary">
              Add Employee
            </button>
          </>
        }
      >
        <form id="add-user-form" onSubmit={handleAddUser} className="space-y-4">
          <div>
            <label className="label-text">Full Name *</label>
            <input
              type="text"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              placeholder="e.g., Alex Morgan"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Email *</label>
            <input
              type="email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              placeholder="alex@slumberflow.demo"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Role</label>
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="input-field"
            >
              <option value="Sales Staff">Sales Staff</option>
              <option value="Store Manager">Store Manager</option>
              <option value="Warehouse Staff">Warehouse Staff</option>
            </select>
          </div>
        </form>
      </Modal>
    </PageTransition>
  );
}
