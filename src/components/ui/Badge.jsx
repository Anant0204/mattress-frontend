import React from 'react';

const VARIANT_MAP = {
  // Order statuses
  'New Order': 'bg-slate-100 text-slate-700 border-slate-200',
  'Advance Received': 'bg-blue-50 text-blue-700 border-blue-200',
  'Waiting for Supplier': 'bg-amber-50 text-amber-700 border-amber-200',
  'Products Received': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Ready for Delivery': 'bg-sky-50 text-sky-700 border-sky-200',
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Fully Paid': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-[#172B4D] text-white border-[#172B4D]',

  // PO statuses
  Draft: 'bg-slate-100 text-slate-600 border-slate-200',
  Sent: 'bg-blue-50 text-blue-700 border-blue-200',
  'Partially Received': 'bg-amber-50 text-amber-700 border-amber-200',
  Received: 'bg-emerald-50 text-emerald-700 border-emerald-200',

  // Delivery statuses
  Waiting: 'bg-amber-50 text-amber-700 border-amber-200',
  'Out for Delivery': 'bg-blue-50 text-blue-700 border-blue-200',

  // Generic tones
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
  info: 'bg-blue-50 text-blue-700 border-blue-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  navy: 'bg-[#172B4D] text-white border-[#172B4D]',
};

const DOT_MAP = {
  'New Order': 'bg-slate-400',
  'Advance Received': 'bg-blue-500',
  'Waiting for Supplier': 'bg-amber-500',
  'Products Received': 'bg-indigo-500',
  'Ready for Delivery': 'bg-sky-500',
  Delivered: 'bg-emerald-500',
  'Fully Paid': 'bg-emerald-500',
  Completed: 'bg-emerald-400',
  Draft: 'bg-slate-400',
  Sent: 'bg-blue-500',
  'Partially Received': 'bg-amber-500',
  Received: 'bg-emerald-500',
  Waiting: 'bg-amber-500',
  'Out for Delivery': 'bg-blue-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
  info: 'bg-blue-500',
  neutral: 'bg-slate-400',
};

export default function Badge({ children, variant, dot = false, className = '' }) {
  const key = variant || (typeof children === 'string' ? children : 'neutral');
  const cls = VARIANT_MAP[key] || VARIANT_MAP.neutral;
  const dotCls = DOT_MAP[key];

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${cls} ${className}`}
    >
      {dot && dotCls && <span className={`h-1.5 w-1.5 rounded-full ${dotCls}`} />}
      {children}
    </span>
  );
}
