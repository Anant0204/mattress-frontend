import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

const TONE_MAP = {
  navy: { bg: 'bg-[#172B4D]/8', icon: 'text-[#172B4D]' },
  blue: { bg: 'bg-blue-50', icon: 'text-[#2563EB]' },
  green: { bg: 'bg-emerald-50', icon: 'text-[#16A34A]' },
  amber: { bg: 'bg-amber-50', icon: 'text-[#F59E0B]' },
  red: { bg: 'bg-red-50', icon: 'text-[#DC2626]' },
  slate: { bg: 'bg-slate-100', icon: 'text-slate-600' },
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendUp = true,
  tone = 'blue',
  delay = 0,
  onClick,
}) {
  const t = TONE_MAP[tone] || TONE_MAP.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -2 }}
      onClick={onClick}
      className={`card-hover p-5 ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#172B4D]">{value}</p>
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] ${t.bg}`}>
            <Icon className={`h-5 w-5 ${t.icon}`} />
          </div>
        )}
      </div>
      {(trend || subtitle) && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {trend && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
                trendUp ? 'bg-emerald-50 text-[#16A34A]' : 'bg-red-50 text-[#DC2626]'
              }`}
            >
              {trendUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {trend}
            </span>
          )}
          {subtitle && <span className="text-slate-500 truncate">{subtitle}</span>}
        </div>
      )}
    </motion.div>
  );
}
