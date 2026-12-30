import React, { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'success', title) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type, title }]);
      setTimeout(() => {
        removeToast(id);
      }, 3600);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((toast) => {
            const styles = {
              success: {
                icon: CheckCircle2,
                iconCls: 'text-[#16A34A]',
                borderCls: 'border-emerald-200',
              },
              error: {
                icon: AlertCircle,
                iconCls: 'text-[#DC2626]',
                borderCls: 'border-red-200',
              },
              info: {
                icon: Info,
                iconCls: 'text-[#2563EB]',
                borderCls: 'border-blue-200',
              },
            }[toast.type] || {
              icon: CheckCircle2,
              iconCls: 'text-[#16A34A]',
              borderCls: 'border-emerald-200',
            };
            const Icon = styles.icon;
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className={`pointer-events-auto flex items-start gap-3 rounded-[12px] border ${styles.borderCls} bg-white p-3.5 shadow-elevated`}
              >
                <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${styles.iconCls}`} />
                <div className="min-w-0 flex-1">
                  {toast.title && (
                    <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
                  )}
                  <p className="text-xs sm:text-sm text-slate-600 leading-snug">{toast.message}</p>
                </div>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="text-slate-400 hover:text-slate-600 transition-colors p-0.5"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
