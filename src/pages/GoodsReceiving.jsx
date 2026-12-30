import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ScanBarcode,
  CheckCircle2,
  Printer,
  QrCode,
  PackageCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/format';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { BarcodeLabelCard } from '../components/ui/BarcodeSVG';
import { PageTransition } from '../components/ui/PageTransition';

export default function GoodsReceiving() {
  const [searchParams] = useSearchParams();
  const { purchaseOrders, suppliers, products, receiveGoods, settings } = useApp();
  const { addToast } = useToast();

  const initialPoId =
    searchParams.get('po') ||
    purchaseOrders.find((po) => po.status !== 'Completed')?.id ||
    purchaseOrders[0]?.id ||
    '';

  const [selectedPoId, setSelectedPoId] = useState(initialPoId);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [receiveQtyMap, setReceiveQtyMap] = useState({});
  const [labelProduct, setLabelProduct] = useState(null);
  const scanRef = useRef(null);

  const selectedPO = purchaseOrders.find((po) => po.id === selectedPoId);
  const supplier = suppliers.find((s) => s.id === selectedPO?.supplierId);

  useEffect(() => {
    setReceiveQtyMap({});
  }, [selectedPoId]);

  const handleBarcodeScan = (e) => {
    e.preventDefault();
    if (!selectedPO) return;
    const code = barcodeInput.trim();
    if (!code) return;

    const item = selectedPO.items.find(
      (it) => it.barcode === code || it.sku.toLowerCase() === code.toLowerCase()
    );
    if (!item) {
      addToast(`Barcode "${code}" does not match any item in ${selectedPO.id}.`, 'error', 'Not in PO');
      return;
    }

    const pending = Math.max(0, item.orderedQty - item.receivedQty);
    const currentEntered = Number(receiveQtyMap[item.productId]) || 0;
    if (currentEntered >= pending) {
      addToast(`All pending units (${pending}) for ${item.name} are already queued.`, 'info');
    } else {
      setReceiveQtyMap((prev) => ({ ...prev, [item.productId]: currentEntered + 1 }));
      addToast(`+1 unit scanned: ${item.name}`, 'success', 'Barcode Matched');
    }
    setBarcodeInput('');
    scanRef.current?.focus();
  };

  const handleConfirmReceive = () => {
    if (!selectedPO) return;
    const totalToReceive = Object.values(receiveQtyMap).reduce(
      (sum, v) => sum + (Number(v) || 0),
      0
    );
    if (totalToReceive <= 0) {
      addToast('Scan or enter at least 1 unit to receive.', 'error', 'Nothing Selected');
      return;
    }
    receiveGoods(selectedPO.id, receiveQtyMap);
    setReceiveQtyMap({});
    addToast(`Received ${totalToReceive} unit${totalToReceive > 1 ? 's' : ''} into inventory stock!`, 'success', 'Goods Received');
  };

  const handleFillAll = () => {
    if (!selectedPO) return;
    const filled = {};
    selectedPO.items.forEach((it) => {
      const pending = Math.max(0, it.orderedQty - it.receivedQty);
      if (pending > 0) filled[it.productId] = pending;
    });
    setReceiveQtyMap(filled);
  };

  return (
    <PageTransition className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#172B4D]">Goods Receiving & Barcode</h2>
          <p className="text-sm text-slate-500">
            Receive full or partial shipments against purchase orders, update stock & print retail barcode labels.
          </p>
        </div>
      </div>

      {/* PO Selector & Supplier Card */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card p-5 space-y-3">
          <label className="label-text !mb-0">Select Purchase Order</label>
          <select
            value={selectedPoId}
            onChange={(e) => setSelectedPoId(e.target.value)}
            className="input-field font-medium"
          >
            {purchaseOrders.map((po) => (
              <option key={po.id} value={po.id}>
                {po.id} — {po.supplierName} ({po.status})
              </option>
            ))}
          </select>
          {selectedPO && (
            <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
              <span>ETA: {formatDate(selectedPO.expectedDelivery)}</span>
              <Badge dot>{selectedPO.status}</Badge>
            </div>
          )}
        </div>

        <div className="card p-5 flex flex-col justify-between">
          <p className="label-text !mb-1">Supplier Details</p>
          {supplier ? (
            <div className="text-sm">
              <p className="font-bold text-[#172B4D]">{supplier.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">
                {supplier.contactPerson} · {supplier.phone}
              </p>
              <p className="text-xs text-slate-500 truncate mt-0.5">{supplier.email}</p>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Select a purchase order</p>
          )}
        </div>

        {/* Barcode Scanner Input */}
        <div className="card p-5 space-y-2.5 bg-blue-50/40 border-blue-100">
          <label className="label-text !mb-0 text-[#2563EB]">Barcode Scanner Input</label>
          <form onSubmit={handleBarcodeScan} className="flex gap-2">
            <div className="relative flex-1">
              <ScanBarcode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2563EB]" />
              <input
                ref={scanRef}
                type="text"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                placeholder="Scan or type barcode/SKU..."
                className="input-field pl-9 font-mono text-xs"
              />
            </div>
            <button type="submit" className="btn-secondary !px-3 text-xs">
              Match
            </button>
          </form>
          <p className="text-[11px] text-slate-500">
            Tip: Click any SKU below to copy/test its barcode scan.
          </p>
        </div>
      </div>

      {/* Receiving Table */}
      {selectedPO && (
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-bold text-[#172B4D]">Shipment Line Items ({selectedPO.id})</h3>
              <p className="text-xs text-slate-500">Supports partial receiving — stock updates immediately on confirm.</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={handleFillAll} className="btn-outline text-xs">
                Fill All Pending
              </button>
              <button type="button" onClick={handleConfirmReceive} className="btn-primary text-xs">
                <PackageCheck className="h-4 w-4" /> Receive Goods
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead>
                <tr>
                  <th className="table-th">Product</th>
                  <th className="table-th">SKU / Barcode</th>
                  <th className="table-th text-center">Expected</th>
                  <th className="table-th text-center">Already Received</th>
                  <th className="table-th text-center">Pending</th>
                  <th className="table-th text-center">Receive Now</th>
                  <th className="table-th text-right">Label</th>
                </tr>
              </thead>
              <tbody>
                {selectedPO.items.map((item) => {
                  const pending = Math.max(0, item.orderedQty - item.receivedQty);
                  const prodRef = products.find((p) => p.id === item.productId);
                  return (
                    <tr key={item.productId} className="hover:bg-slate-50/70">
                      <td className="table-td font-semibold text-[#172B4D]">{item.name}</td>
                      <td className="table-td">
                        <button
                          type="button"
                          onClick={() => setBarcodeInput(item.barcode)}
                          className="text-left group"
                          title="Click to populate scanner input"
                        >
                          <p className="font-mono text-xs font-semibold text-slate-800 group-hover:text-[#2563EB]">
                            {item.sku}
                          </p>
                          <p className="font-mono text-[11px] text-slate-400">{item.barcode}</p>
                        </button>
                      </td>
                      <td className="table-td text-center font-medium">{item.orderedQty}</td>
                      <td className="table-td text-center font-semibold text-[#16A34A]">
                        {item.receivedQty}
                      </td>
                      <td className="table-td text-center">
                        <Badge variant={pending > 0 ? 'warning' : 'success'}>
                          {pending > 0 ? `${pending} pending` : 'Done'}
                        </Badge>
                      </td>
                      <td className="table-td text-center">
                        {pending > 0 ? (
                          <input
                            type="number"
                            min="0"
                            max={pending}
                            value={receiveQtyMap[item.productId] ?? ''}
                            onChange={(e) =>
                              setReceiveQtyMap((prev) => ({
                                ...prev,
                                [item.productId]: e.target.value,
                              }))
                            }
                            placeholder="0"
                            className="input-field !w-20 mx-auto text-center !py-1.5 font-semibold"
                          />
                        ) : (
                          <CheckCircle2 className="mx-auto h-5 w-5 text-[#16A34A]" />
                        )}
                      </td>
                      <td className="table-td text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setLabelProduct(
                              prodRef || {
                                name: item.name,
                                sku: item.sku,
                                barcode: item.barcode,
                                sellingPrice: item.unitCost * 1.8,
                              }
                            )
                          }
                          className="btn-outline !px-2.5 !py-1.5 text-xs"
                        >
                          <QrCode className="h-3.5 w-3.5 text-[#2563EB]" /> Label
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Barcode Label Modal */}
      <Modal
        isOpen={Boolean(labelProduct)}
        onClose={() => setLabelProduct(null)}
        title="Print Barcode Label"
        subtitle="Attach generated label to received mattress or bedding carton."
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setLabelProduct(null)} className="btn-outline">
              Close
            </button>
            <button type="button" onClick={() => window.print()} className="btn-primary">
              <Printer className="h-4 w-4" /> Print Label
            </button>
          </>
        }
      >
        {labelProduct && (
          <div className="print-area">
            <BarcodeLabelCard product={labelProduct} settings={settings} />
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}
