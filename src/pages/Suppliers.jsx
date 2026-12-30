import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Phone,
  Mail,
  MapPin,
  Edit3,
  Trash2,
  History,
  Truck,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate } from '../utils/format';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { PageTransition } from '../components/ui/PageTransition';

const EMPTY_SUP = {
  name: '',
  contactPerson: '',
  phone: '',
  email: '',
  address: '',
  leadTimeDays: '7',
};

export default function Suppliers() {
  const { suppliers, purchaseOrders, addSupplier, updateSupplier, deleteSupplier, settings } = useApp();
  const { addToast } = useToast();
  const currency = settings?.currency || 'USD';

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SUP);
  const [historySup, setHistorySup] = useState(null);
  const [supplierToDelete, setSupplierToDelete] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return suppliers.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.contactPerson.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
    );
  }, [suppliers, search]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_SUP);
    setModalOpen(true);
  };

  const openEdit = (sup) => {
    setEditingId(sup.id);
    setForm({
      name: sup.name,
      contactPerson: sup.contactPerson,
      phone: sup.phone,
      email: sup.email,
      address: sup.address,
      leadTimeDays: String(sup.leadTimeDays || 7),
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.contactPerson.trim()) {
      addToast('Supplier name and contact person are required.', 'error');
      return;
    }
    if (editingId) {
      updateSupplier(editingId, { ...form, leadTimeDays: Number(form.leadTimeDays) || 7 });
      addToast(`Updated supplier "${form.name}".`, 'success');
    } else {
      addSupplier(form);
      addToast(`Added supplier "${form.name}".`, 'success');
    }
    setModalOpen(false);
  };

  return (
    <PageTransition className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#172B4D]">Suppliers</h2>
          <p className="text-sm text-slate-500">
            Manage mattress, bed frame and textile vendors and inspect their purchase history.
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary self-start sm:self-auto">
          <Plus className="h-4 w-4" /> Add Supplier
        </button>
      </div>

      <div className="card p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search suppliers by name, contact or email..."
            className="input-field pl-9"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((sup) => {
          const supPOs = purchaseOrders.filter((po) => po.supplierId === sup.id);
          return (
            <div key={sup.id} className="card-hover p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-navy-50 text-[#172B4D]">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#172B4D]">{sup.name}</h3>
                    <p className="text-xs text-slate-500">Contact: {sup.contactPerson}</p>
                  </div>
                </div>
                <Badge variant="info">{sup.leadTimeDays}d lead</Badge>
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span>{sup.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span>{sup.email}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>{sup.address}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-[10px] bg-slate-50 border border-slate-100 p-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-500">Total Purchased</p>
                  <p className="text-sm font-bold text-[#172B4D]">
                    {formatCurrency(sup.totalPurchased, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-500">Purchase Orders</p>
                  <p className="text-sm font-bold text-[#2563EB]">{supPOs.length} POs</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setHistorySup(sup)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  <History className="h-3.5 w-3.5" /> Purchase History
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(sup)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#172B4D]"
                    title="Edit"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSupplierToDelete(sup)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-[#DC2626]"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Supplier' : 'Add Supplier'}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" form="supplier-form" className="btn-primary">
              {editingId ? 'Save Changes' : 'Add Supplier'}
            </button>
          </>
        }
      >
        <form id="supplier-form" onSubmit={handleSave} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label-text">Supplier Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
              placeholder="e.g., Apex Comfort Industries"
            />
          </div>
          <div>
            <label className="label-text">Contact Person *</label>
            <input
              type="text"
              value={form.contactPerson}
              onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Lead Time (Days)</label>
            <input
              type="number"
              min="1"
              value={form.leadTimeDays}
              onChange={(e) => setForm({ ...form, leadTimeDays: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-text">Warehouse / Office Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="input-field"
            />
          </div>
        </form>
      </Modal>

      {/* Purchase History Modal */}
      <Modal
        isOpen={Boolean(historySup)}
        onClose={() => setHistorySup(null)}
        title={historySup ? `${historySup.name} — Purchase History` : ''}
        size="lg"
        footer={
          <button type="button" onClick={() => setHistorySup(null)} className="btn-outline">
            Close
          </button>
        }
      >
        {historySup && (
          <div className="space-y-3">
            {purchaseOrders.filter((po) => po.supplierId === historySup.id).length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">No purchase orders recorded for this supplier yet.</p>
            ) : (
              purchaseOrders
                .filter((po) => po.supplierId === historySup.id)
                .map((po) => (
                  <div
                    key={po.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#2563EB]">{po.id}</span>
                        <Badge dot>{po.status}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        Ordered {formatDate(po.orderDate)} · ETA {formatDate(po.expectedDelivery)}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-[#172B4D]">
                      {formatCurrency(po.totalAmount, currency)}
                    </p>
                  </div>
                ))
            )}
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(supplierToDelete)}
        onClose={() => setSupplierToDelete(null)}
        title="Confirm Delete"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setSupplierToDelete(null)}
              className="btn-outline"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (!supplierToDelete) return;
                deleteSupplier(supplierToDelete.id);
                addToast(`Removed supplier "${supplierToDelete.name}".`, 'info', 'Supplier Deleted');
                setSupplierToDelete(null);
              }}
              className="btn-danger"
            >
              <Trash2 className="h-4 w-4" /> Delete Supplier
            </button>
          </>
        }
      >
        {supplierToDelete && (
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-[#DC2626]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-slate-700 leading-relaxed">
                Are you sure you want to delete{' '}
                <span className="font-bold text-[#172B4D]">{supplierToDelete.name}</span>?
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Contact: {supplierToDelete.contactPerson} · This supplier will be removed from your
                directory.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}
