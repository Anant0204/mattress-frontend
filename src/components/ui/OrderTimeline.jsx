import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { ORDER_TIMELINE_STEPS, getOrderTimelineIndex } from '../../utils/format';

export default function OrderTimeline({ status }) {
  const currentIdx = getOrderTimelineIndex(status);

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="min-w-[640px] flex items-start justify-between relative pt-1">
        {/* Background track */}
        <div className="absolute left-5 right-5 top-5 h-0.5 bg-slate-200 rounded-full" />
        {/* Active progress track */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(currentIdx / (ORDER_TIMELINE_STEPS.length - 1)) * 100}%` }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-5 top-5 h-0.5 bg-[#2563EB] rounded-full max-w-[calc(100%-2.5rem)]"
        />

        {ORDER_TIMELINE_STEPS.map((step, idx) => {
          const isCompleted = idx < currentIdx;
          const isCurrent = idx === currentIdx;
          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center flex-1 text-center px-1">
              <motion.div
                initial={{ scale: 0.85, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: idx * 0.05 }}
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold transition-all ${
                  isCompleted
                    ? 'border-[#16A34A] bg-[#16A34A] text-white'
                    : isCurrent
                    ? 'border-[#2563EB] bg-[#2563EB] text-white ring-4 ring-blue-100'
                    : 'border-slate-200 bg-white text-slate-400'
                }`}
              >
                {isCompleted ? <Check className="h-4 w-4" strokeWidth={2.75} /> : idx + 1}
              </motion.div>
              <p
                className={`mt-2 text-[11px] font-semibold leading-tight ${
                  isCompleted
                    ? 'text-[#172B4D]'
                    : isCurrent
                    ? 'text-[#2563EB]'
                    : 'text-slate-400'
                }`}
              >
                {step.label}
              </p>
              {isCurrent && (
                <span className="mt-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB]">
                  Current
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
