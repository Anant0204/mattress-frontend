export function formatCurrency(amount, currency = 'USD') {
  const value = Number(amount) || 0;
  const symbolMap = {
    USD: '$',
    GBP: '£',
    EUR: '€',
    AUD: 'A$',
    INR: '₹',
  };
  const sym = symbolMap[currency] || '$';
  return `${sym}${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatCurrencyShort(amount, currency = 'USD') {
  const value = Number(amount) || 0;
  const symbolMap = {
    USD: '$',
    GBP: '£',
    EUR: '€',
    AUD: 'A$',
    INR: '₹',
  };
  const sym = symbolMap[currency] || '$';
  if (value >= 1000) {
    return `${sym}${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
  }
  return `${sym}${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

export function generateId(prefix, existingList = []) {
  const nums = existingList
    .map((item) => {
      const match = String(item.id || '').match(/(\d+)$/);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 100) + 1;
  return `${prefix}-${next}`;
}

export function generateBarcode(sku = '') {
  const seed = sku.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const rand = Math.floor(100000 + Math.random() * 899999);
  return `890${String((seed % 900) + 100)}${rand}`;
}

export const ORDER_STATUSES = [
  'New Order',
  'Advance Received',
  'Waiting for Supplier',
  'Products Received',
  'Ready for Delivery',
  'Delivered',
  'Fully Paid',
  'Completed',
];

export const ORDER_TIMELINE_STEPS = [
  { key: 'order', label: 'Customer Order', short: 'Order' },
  { key: 'advance', label: 'Advance Received', short: 'Advance' },
  { key: 'purchase', label: 'Supplier Purchase', short: 'PO Sent' },
  { key: 'received', label: 'Goods Received', short: 'Received' },
  { key: 'delivery', label: 'Customer Delivery', short: 'Delivered' },
  { key: 'payment', label: 'Final Payment', short: 'Paid' },
  { key: 'completed', label: 'Completed', short: 'Done' },
];

export function getOrderTimelineIndex(status) {
  switch (status) {
    case 'New Order':
      return 0;
    case 'Advance Received':
      return 1;
    case 'Waiting for Supplier':
      return 2;
    case 'Products Received':
    case 'Ready for Delivery':
      return 3;
    case 'Delivered':
      return 4;
    case 'Fully Paid':
      return 5;
    case 'Completed':
      return 6;
    default:
      return 0;
  }
}

export const PO_STATUSES = ['Draft', 'Sent', 'Partially Received', 'Received', 'Completed'];

export const DELIVERY_STATUSES = ['Waiting', 'Ready for Delivery', 'Out for Delivery', 'Delivered'];

export const CATEGORIES = ['Mattresses', 'Bed Bases', 'Pillows', 'Bedding Accessories'];

export const PAYMENT_METHODS = ['Cash', 'Card', 'Bank Transfer', 'Digital Wallet'];
