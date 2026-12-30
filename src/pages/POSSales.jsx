import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  ScanBarcode,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Banknote,
  CreditCard,
  Wallet,
  Printer,
  CheckCircle2,
  Tag,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDateTime, CATEGORIES } from '../utils/format';
import ProductVisual from '../components/ui/ProductVisual';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { PageTransition } from '../components/ui/PageTransition';

export default function POSSales() {
  const { products, posSales, completePosSale, settings } = useApp();
  const { addToast } = useToast();
  const currency = settings?.currency || 'USD';

  const [search, setSearch] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [receiptSale, setReceiptSale] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const barcodeRef = useRef(null);

  useEffect(() => {
    if (!isFullscreen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !receiptSale) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isFullscreen, receiptSale]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = category === 'All' || p.category === category;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.includes(q);
      return matchCat && matchQ;
    });
  }, [products, search, category]);

  const addToCart = (product) => {
    const avail = Math.max(0, product.totalStock - product.reservedStock);
    if (avail <= 0) {
      addToast(`${product.name} is currently out of available stock.`, 'error', 'Out of Stock');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((it) => it.productId === product.id);
      if (existing) {
        if (existing.quantity >= avail) {
          addToast(`Only ${avail} available units in stock.`, 'info', 'Stock Limit');
          return prev;
        }
        return prev.map((it) =>
          it.productId === product.id ? { ...it, quantity: it.quantity + 1 } : it
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          variation: product.variation,
          unitPrice: product.sellingPrice,
          quantity: 1,
          maxStock: avail,
        },
      ];
    });
  };

  const updateCartQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((it) => {
          if (it.productId !== productId) return it;
          const nextQty = it.quantity + delta;
          if (nextQty <= 0) return null;
          if (nextQty > it.maxStock) {
            addToast(`Max available stock is ${it.maxStock}.`, 'info');
            return it;
          }
          return { ...it, quantity: nextQty };
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((it) => it.productId !== productId));
  };

  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    const code = barcodeInput.trim();
    if (!code) return;
    const found = products.find(
      (p) => p.barcode === code || p.sku.toLowerCase() === code.toLowerCase()
    );
    if (found) {
      addToCart(found);
      addToast(`Added ${found.name} to cart.`, 'success', 'Barcode Scanned');
      setBarcodeInput('');
    } else {
      addToast(`No product found for barcode "${code}".`, 'error', 'Not Found');
    }
    barcodeRef.current?.focus();
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0),
    [cart]
  );
  const discountVal = Math.min(subtotal, Math.max(0, Number(discount) || 0));
  const totalAmount = Math.max(0, subtotal - discountVal);

  const handleCompleteSale = () => {
    if (cart.length === 0) {
      addToast('Add at least one product to complete the sale.', 'error', 'Cart Empty');
      return;
    }
    const salePayload = {
      items: cart.map(({ maxStock, ...rest }) => rest),
      subtotal,
      discount: discountVal,
      totalAmount,
      paymentMethod,
      customerName: 'Walk-in Customer',
    };
    completePosSale(salePayload);
    setReceiptSale({
      id: `POS-${9000 + posSales.length + 1}`,
      date: new Date().toISOString(),
      ...salePayload,
    });
    setCart([]);
    setDiscount('');
    addToast(`Sale completed (${formatCurrency(totalAmount, currency)}) via ${paymentMethod}. Stock updated!`, 'success', 'POS Sale Complete');
  };

  return (
    <PageTransition
      className={
        isFullscreen
          ? 'fixed inset-0 z-40 bg-[#F8FAFC] overflow-y-auto p-4 sm:p-6 space-y-4'
          : 'space-y-4'
      }
    >
      {/* Top Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#172B4D]">POS / Counter Sales</h2>
          <p className="text-sm text-slate-500">
            Fast walk-in billing with barcode scanning, instant stock deduction & receipt printing.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-[10px] px-3 py-2">
            <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
            <span>{posSales.length} counter sales recorded</span>
          </div>
          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            className={isFullscreen ? 'btn-primary text-xs !py-2' : 'btn-outline text-xs !py-2'}
            title={isFullscreen ? 'Exit Full Screen (Esc)' : 'Open Full Screen POS'}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" /> Full Screen
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Split POS Layout */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-start">
        {/* Left: Search, Barcode, Categories, Product Grid */}
        <div className="xl:col-span-8 space-y-4">
          <div className="card p-3.5 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products by name or SKU..."
                className="input-field pl-9"
              />
            </div>
            <form onSubmit={handleBarcodeSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <ScanBarcode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2563EB]" />
                <input
                  ref={barcodeRef}
                  type="text"
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  placeholder="Scan barcode & press Enter..."
                  className="input-field pl-9 font-mono text-xs"
                />
              </div>
              <button type="submit" className="btn-primary !px-3.5 text-xs shrink-0">
                Scan
              </button>
            </form>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap gap-2">
            {['All', ...CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all border ${
                  category === cat
                    ? 'bg-[#172B4D] text-white border-[#172B4D] shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const avail = Math.max(0, product.totalStock - product.reservedStock);
              const isLow = avail <= product.lowStockThreshold && avail > 0;
              const isOut = avail === 0;
              const inCart = cart.find((c) => c.productId === product.id);

              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => addToCart(product)}
                  disabled={isOut}
                  className={`card p-3.5 text-left transition-all flex flex-col gap-3 group ${
                    isOut
                      ? 'opacity-55 cursor-not-allowed'
                      : 'hover:border-[#2563EB] hover:shadow-card active:scale-[0.985]'
                  } ${inCart ? 'ring-2 ring-[#2563EB]/30 border-[#2563EB]' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2 w-full">
                    <ProductVisual
                      type={product.visualType}
                      accent={product.accent}
                      className="h-14 w-16 shrink-0"
                    />
                    <Badge variant={isOut ? 'danger' : isLow ? 'warning' : 'success'}>
                      {isOut ? 'Out' : `${avail} avail`}
                    </Badge>
                  </div>
                  <div className="min-w-0 flex-1 w-full">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      {product.category}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-sm font-semibold text-[#172B4D] group-hover:text-[#2563EB] transition-colors">
                      {product.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                      {product.variation}
                    </p>
                  </div>
                  <div className="flex items-center justify-between w-full border-t border-slate-100 pt-2.5">
                    <span className="text-base font-bold text-[#172B4D]">
                      {formatCurrency(product.sellingPrice, currency)}
                    </span>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
                      {inCart ? <span className="text-xs font-bold">{inCart.quantity}</span> : <Plus className="h-4 w-4" />}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Cart & Checkout Panel */}
        <div className="card xl:col-span-4 xl:sticky xl:top-20 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 bg-[#172B4D] px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <ShoppingCart className="h-5 w-5 text-blue-300" />
              <div>
                <h3 className="text-sm font-bold">Current Bill</h3>
                <p className="text-[11px] text-blue-200/80">Walk-in Customer</p>
              </div>
            </div>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-[11px] font-medium text-blue-200 hover:text-white underline"
              >
                Clear
              </button>
            )}
          </div>

          <div className="max-h-[320px] overflow-y-auto divide-y divide-slate-100 px-4">
            {cart.length === 0 ? (
              <div className="py-12 text-center">
                <ShoppingCart className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm font-medium text-slate-600">Cart is empty</p>
                <p className="mt-0.5 text-xs text-slate-400">Tap a product or scan a barcode to start billing.</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.productId} className="py-3 flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#172B4D] line-clamp-1">{item.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {formatCurrency(item.unitPrice, currency)} each
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, -1)}
                        className="rounded-md p-1 text-slate-600 hover:bg-white hover:text-[#172B4D]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-bold text-[#172B4D]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, 1)}
                        className="rounded-md p-1 text-slate-600 hover:bg-white hover:text-[#172B4D]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right shrink-0 flex flex-col items-end gap-2">
                    <p className="text-xs font-bold text-[#172B4D]">
                      {formatCurrency(item.unitPrice * item.quantity, currency)}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId)}
                      className="text-slate-400 hover:text-[#DC2626]"
                      title="Remove"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-slate-100 bg-slate-50/70 p-4 space-y-4">
            {/* Discount */}
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 shrink-0">
                <Tag className="h-3.5 w-3.5" /> Discount:
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                placeholder="0.00"
                className="input-field !py-1.5 text-right text-xs"
              />
            </div>

            {/* Totals */}
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold">{formatCurrency(subtotal, currency)}</span>
              </div>
              {discountVal > 0 && (
                <div className="flex justify-between text-[#16A34A]">
                  <span>Discount</span>
                  <span className="font-semibold">-{formatCurrency(discountVal, currency)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-[#172B4D]">
                <span>Total Due</span>
                <span>{formatCurrency(totalAmount, currency)}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <p className="label-text">Payment Method</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: 'Cash', icon: Banknote },
                  { key: 'Card', icon: CreditCard },
                  { key: 'Digital Wallet', icon: Wallet, label: 'Other' },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = paymentMethod === m.key;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setPaymentMethod(m.key)}
                      className={`flex flex-col items-center gap-1 rounded-[10px] border py-2.5 text-xs font-semibold transition-all ${
                        active
                          ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{m.label || m.key}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCompleteSale}
              disabled={cart.length === 0}
              className="btn-secondary w-full py-3 text-sm font-bold"
            >
              Complete Sale · {formatCurrency(totalAmount, currency)}
            </button>
          </div>
        </div>
      </div>

      {/* Receipt Preview & Print Modal */}
      <Modal
        isOpen={Boolean(receiptSale)}
        onClose={() => setReceiptSale(null)}
        title="Receipt Preview"
        subtitle="Sale completed and inventory stock automatically updated."
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setReceiptSale(null)} className="btn-outline">
              Close
            </button>
            <button type="button" onClick={() => window.print()} className="btn-primary">
              <Printer className="h-4 w-4" /> Print Receipt
            </button>
          </>
        }
      >
        {receiptSale && (
          <div className="print-area rounded-[12px] border border-dashed border-slate-300 bg-white p-5 font-mono text-xs text-slate-800 space-y-4">
            <div className="text-center border-b border-dashed border-slate-300 pb-3">
              <p className="text-sm font-bold font-sans text-[#172B4D]">
                {settings?.storeName || 'SlumberFlow Bedding Co.'}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5 font-sans">
                {settings?.address}
              </p>
              <p className="text-[10px] text-slate-500 font-sans">{settings?.phone}</p>
            </div>

            <div className="flex justify-between text-[11px]">
              <span>Receipt: <strong>{receiptSale.id}</strong></span>
              <span>{formatDateTime(receiptSale.date)}</span>
            </div>

            <div className="border-y border-dashed border-slate-300 py-2.5 space-y-1.5">
              {receiptSale.items.map((it, i) => (
                <div key={i} className="flex justify-between gap-2">
                  <span className="truncate">
                    {it.quantity}× {it.name}
                  </span>
                  <span className="shrink-0 font-semibold">
                    {formatCurrency(it.unitPrice * it.quantity, currency)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(receiptSale.subtotal, currency)}</span>
              </div>
              {receiptSale.discount > 0 && (
                <div className="flex justify-between text-[#16A34A]">
                  <span>Discount</span>
                  <span>-{formatCurrency(receiptSale.discount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-[#172B4D] pt-1">
                <span>TOTAL PAID</span>
                <span>{formatCurrency(receiptSale.totalAmount, currency)}</span>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 pt-1">
                <span>Payment Method</span>
                <span>{receiptSale.paymentMethod}</span>
              </div>
            </div>

            <p className="text-center text-[10px] text-slate-500 font-sans pt-2 border-t border-dashed border-slate-300">
              {settings?.receiptFooter}
            </p>
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}
