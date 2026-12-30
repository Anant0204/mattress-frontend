import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  QrCode,
  Printer,
  Package,
  AlertTriangle,
  Boxes,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, CATEGORIES, generateBarcode } from '../utils/format';
import ProductVisual from '../components/ui/ProductVisual';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { BarcodeLabelCard } from '../components/ui/BarcodeSVG';
import { PageTransition } from '../components/ui/PageTransition';

const EMPTY_FORM = {
  name: '',
  category: 'Mattresses',
  sku: '',
  barcode: '',
  description: '',
  variation: '',
  purchasePrice: '',
  sellingPrice: '',
  totalStock: '',
  lowStockThreshold: '5',
};

export default function Inventory() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, addProduct, updateProduct, deleteProduct, settings } = useApp();
  const { addToast } = useToast();
  const currency = settings?.currency || 'USD';

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [catFilter, setCatFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [barcodeProduct, setBarcodeProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openAddModal();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, barcode: generateBarcode('NEW') });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      sku: product.sku,
      barcode: product.barcode,
      description: product.description || '',
      variation: product.variation || '',
      purchasePrice: String(product.purchasePrice),
      sellingPrice: String(product.sellingPrice),
      totalStock: String(product.totalStock),
      lowStockThreshold: String(product.lowStockThreshold),
    });
    setErrors({});
    setModalOpen(true);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const avail = Math.max(0, p.totalStock - p.reservedStock);
      const isLow = avail <= p.lowStockThreshold;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.includes(q);
      const matchCat = catFilter === 'All' || p.category === catFilter;
      const matchStock =
        stockFilter === 'All' ||
        (stockFilter === 'Low Stock' && isLow) ||
        (stockFilter === 'In Stock' && !isLow);
      return matchQ && matchCat && matchStock;
    });
  }, [products, search, catFilter, stockFilter]);

  const totals = useMemo(() => {
    const totalUnits = products.reduce((s, p) => s + p.totalStock, 0);
    const reserved = products.reduce((s, p) => s + p.reservedStock, 0);
    const available = Math.max(0, totalUnits - reserved);
    const lowCount = products.filter((p) => p.totalStock - p.reservedStock <= p.lowStockThreshold).length;
    return { totalUnits, reserved, available, lowCount };
  }, [products]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Product name is required';
    if (!form.sku.trim()) errs.sku = 'SKU is required';
    if (!form.sellingPrice || Number(form.sellingPrice) <= 0) errs.sellingPrice = 'Valid selling price required';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (editingId) {
      updateProduct(editingId, form);
      addToast(`Updated "${form.name}".`, 'success', 'Product Updated');
    } else {
      addProduct(form);
      addToast(`Added "${form.name}" to inventory.`, 'success', 'Product Added');
    }
    setModalOpen(false);
  };

  return (
    <PageTransition className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#172B4D]">Products & Inventory</h2>
          <p className="text-sm text-slate-500">
            Track mattresses, bed bases, pillows & accessories with reserved vs available stock and barcode labels.
          </p>
        </div>
        <button type="button" onClick={openAddModal} className="btn-primary self-start sm:self-auto">
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-navy-50 text-[#172B4D]">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase text-slate-500">Total SKUs</p>
            <p className="text-lg font-bold text-[#172B4D]">{products.length}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-blue-50 text-[#2563EB]">
            <Boxes className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase text-slate-500">Total / Reserved</p>
            <p className="text-lg font-bold text-[#172B4D]">
              {totals.totalUnits} <span className="text-xs font-medium text-slate-400">/ {totals.reserved}</span>
            </p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-emerald-50 text-[#16A34A]">
            <Boxes className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase text-slate-500">Available Stock</p>
            <p className="text-lg font-bold text-[#16A34A]">{totals.available}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-amber-50 text-[#F59E0B]">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase text-slate-500">Low Stock</p>
            <p className="text-lg font-bold text-amber-600">{totals.lowCount}</p>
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
            placeholder="Search by product name, SKU or barcode..."
            className="input-field pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2.5">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="input-field !w-auto min-w-[165px]"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="input-field !w-auto min-w-[130px]"
          >
            <option value="All">All Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="In Stock">Healthy Stock</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px]">
            <thead>
              <tr>
                <th className="table-th">Product</th>
                <th className="table-th">SKU / Barcode</th>
                <th className="table-th">Category</th>
                <th className="table-th text-right">Cost</th>
                <th className="table-th text-right">Price</th>
                <th className="table-th text-center">Total</th>
                <th className="table-th text-center">Reserved</th>
                <th className="table-th text-center">Available</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const avail = Math.max(0, p.totalStock - p.reservedStock);
                const isLow = avail <= p.lowStockThreshold;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="table-td">
                      <div className="flex items-center gap-3">
                        <ProductVisual type={p.visualType} accent={p.accent} className="h-11 w-12 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#172B4D] truncate max-w-[220px]">{p.name}</p>
                          <p className="text-[11px] text-slate-500">{p.variation}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-td">
                      <p className="font-mono text-xs font-semibold text-slate-800">{p.sku}</p>
                      <p className="font-mono text-[11px] text-slate-400">{p.barcode}</p>
                    </td>
                    <td className="table-td text-xs text-slate-600">{p.category}</td>
                    <td className="table-td text-right text-xs text-slate-500">
                      {formatCurrency(p.purchasePrice, currency)}
                    </td>
                    <td className="table-td text-right font-semibold text-[#172B4D]">
                      {formatCurrency(p.sellingPrice, currency)}
                    </td>
                    <td className="table-td text-center font-medium text-slate-800">{p.totalStock}</td>
                    <td className="table-td text-center text-xs text-amber-600 font-semibold">{p.reservedStock}</td>
                    <td className="table-td text-center font-bold text-[#172B4D]">{avail}</td>
                    <td className="table-td">
                      <Badge variant={avail === 0 ? 'danger' : isLow ? 'warning' : 'success'} dot>
                        {avail === 0 ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
                      </Badge>
                    </td>
                    <td className="table-td text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setBarcodeProduct(p)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-[#2563EB]"
                          title="Barcode & Label"
                        >
                          <QrCode className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#172B4D]"
                          title="Edit product"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setProductToDelete(p)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-[#DC2626]"
                          title="Delete product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Product' : 'Add New Product'}
        subtitle="Configure pricing, variation, stock levels, and barcode identifier."
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" form="product-form" className="btn-primary">
              {editingId ? 'Save Changes' : 'Add Product'}
            </button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label-text">Product Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., CloudRest Orthopedic Hybrid Mattress"
              className="input-field"
            />
            {errors.name && <p className="mt-1 text-xs text-[#DC2626]">{errors.name}</p>}
          </div>
          <div>
            <label className="label-text">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input-field"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Size / Variation</label>
            <input
              type="text"
              value={form.variation}
              onChange={(e) => setForm({ ...form, variation: e.target.value })}
              placeholder='e.g., Queen (60" × 80")'
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">SKU *</label>
            <input
              type="text"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
              placeholder="MAT-CRH-QN"
              className="input-field font-mono"
            />
            {errors.sku && <p className="mt-1 text-xs text-[#DC2626]">{errors.sku}</p>}
          </div>
          <div>
            <label className="label-text">Barcode</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.barcode}
                onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                className="input-field font-mono"
              />
              <button
                type="button"
                onClick={() => setForm({ ...form, barcode: generateBarcode(form.sku || 'PRD') })}
                className="btn-outline !px-3 shrink-0"
                title="Generate barcode"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div>
            <label className="label-text">Purchase Price (Cost)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.purchasePrice}
              onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Selling Price *</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.sellingPrice}
              onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
              className="input-field"
            />
            {errors.sellingPrice && <p className="mt-1 text-xs text-[#DC2626]">{errors.sellingPrice}</p>}
          </div>
          <div>
            <label className="label-text">Opening / Total Stock</label>
            <input
              type="number"
              min="0"
              value={form.totalStock}
              onChange={(e) => setForm({ ...form, totalStock: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Low Stock Threshold</label>
            <input
              type="number"
              min="0"
              value={form.lowStockThreshold}
              onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-text">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Brief material & comfort specification..."
              className="input-field resize-none"
            />
          </div>
        </form>
      </Modal>

      {/* Barcode Label Preview Modal */}
      <Modal
        isOpen={Boolean(barcodeProduct)}
        onClose={() => setBarcodeProduct(null)}
        title="Barcode Label Preview"
        subtitle="Print-ready retail label formatted for thermal barcode printers."
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setBarcodeProduct(null)} className="btn-outline">
              Close
            </button>
            <button type="button" onClick={() => window.print()} className="btn-primary">
              <Printer className="h-4 w-4" /> Print Label
            </button>
          </>
        }
      >
        {barcodeProduct && (
          <div className="print-area space-y-4">
            <BarcodeLabelCard product={barcodeProduct} settings={settings} />
            <div className="rounded-[10px] bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 flex justify-between">
              <span>Format: <strong>{settings?.barcode?.format || 'CODE128'}</strong></span>
              <span>Label Size: <strong>{settings?.barcode?.labelSize || '50x30mm'}</strong></span>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(productToDelete)}
        onClose={() => setProductToDelete(null)}
        title="Confirm Delete"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setProductToDelete(null)}
              className="btn-outline"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (!productToDelete) return;
                deleteProduct(productToDelete.id);
                addToast(`Removed "${productToDelete.name}".`, 'info', 'Product Deleted');
                setProductToDelete(null);
              }}
              className="btn-danger"
            >
              <Trash2 className="h-4 w-4" /> Delete Product
            </button>
          </>
        }
      >
        {productToDelete && (
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-[#DC2626]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-slate-700 leading-relaxed">
                Are you sure you want to delete{' '}
                <span className="font-bold text-[#172B4D]">{productToDelete.name}</span>?
              </p>
              <p className="mt-1 text-xs text-slate-500">
                SKU: <span className="font-mono">{productToDelete.sku}</span> · This product will be
                removed from your inventory list.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}
