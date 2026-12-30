import React from 'react';
import { formatCurrency } from '../../utils/format';

// Deterministic Code128-style bar visual from any code string
export function BarcodeSVG({ value = '890101442190', height = 46, className = '' }) {
  const code = String(value || '000000000000');
  const bars = [];
  let x = 2;

  // Start guard
  bars.push({ x, w: 2 });
  x += 4;
  bars.push({ x, w: 1 });
  x += 3;

  for (let i = 0; i < code.length; i++) {
    const ch = code.charCodeAt(i);
    const w1 = (ch % 3) + 1;
    const g1 = ((ch >> 1) % 2) + 1;
    const w2 = ((ch >> 2) % 2) + 1;
    const g2 = ((ch >> 3) % 3) + 1;
    bars.push({ x, w: w1 });
    x += w1 + g1;
    bars.push({ x, w: w2 });
    x += w2 + g2;
  }

  // Stop guard
  bars.push({ x, w: 2 });
  x += 4;
  bars.push({ x, w: 1 });
  x += 3;
  bars.push({ x, w: 2 });
  x += 4;

  const totalWidth = Math.max(x, 120);

  return (
    <svg
      viewBox={`0 0 ${totalWidth} ${height + 16}`}
      className={`w-full max-w-[260px] ${className}`}
      role="img"
      aria-label={`Barcode ${code}`}
    >
      <rect x="0" y="0" width={totalWidth} height={height + 16} fill="#FFFFFF" />
      {bars.map((b, idx) => (
        <rect key={idx} x={b.x} y={2} width={b.w} height={height} fill="#0F172A" />
      ))}
      <text
        x={totalWidth / 2}
        y={height + 13}
        textAnchor="middle"
        fontSize="9.5"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontWeight="600"
        fill="#334155"
        letterSpacing="1.6"
      >
        {code}
      </text>
    </svg>
  );
}

export function BarcodeLabelCard({ product, settings, compact = false }) {
  const showStore = settings?.barcode?.showStoreName ?? true;
  const showPrice = settings?.barcode?.showPrice ?? true;
  const showSku = settings?.barcode?.showSku ?? true;

  return (
    <div
      className={`rounded-[10px] border-2 border-dashed border-slate-300 bg-white ${
        compact ? 'p-3' : 'p-4'
      } text-center flex flex-col items-center justify-center`}
    >
      {showStore && (
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#172B4D]">
          {settings?.storeName || 'SlumberFlow Bedding Co.'}
        </p>
      )}
      <p className={`mt-1 font-semibold text-slate-900 line-clamp-1 ${compact ? 'text-xs' : 'text-sm'}`}>
        {product.name}
      </p>
      {showSku && (
        <p className="text-[10px] text-slate-500 mt-0.5">
          SKU: <span className="font-mono font-medium">{product.sku}</span>
          {product.variation ? ` · ${product.variation}` : ''}
        </p>
      )}
      <div className="mt-2 w-full flex justify-center">
        <BarcodeSVG value={product.barcode} height={compact ? 36 : 48} />
      </div>
      {showPrice && (
        <p className={`mt-1.5 font-bold text-[#172B4D] ${compact ? 'text-sm' : 'text-base'}`}>
          {formatCurrency(product.sellingPrice, settings?.currency)}
        </p>
      )}
    </div>
  );
}
