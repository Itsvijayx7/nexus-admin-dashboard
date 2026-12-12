import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { dismissToast } from '../../store/slices/uiSlice';
import { cn } from '../../utils/formatters';

const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    iconClass: 'text-success',
    ringClass: 'border-success/30',
  },
  error: {
    icon: AlertCircle,
    iconClass: 'text-error',
    ringClass: 'border-error/30',
  },
  warning: {
    icon: AlertTriangle,
    iconClass: 'text-warning',
    ringClass: 'border-warning/30',
  },
  info: {
    icon: Info,
    iconClass: 'text-info',
    ringClass: 'border-info/30',
  },
};

function ToastItem({ toast }) {
  const dispatch = useDispatch();
  const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
  const Icon = style.icon;

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(dismissToast(toast.id));
    }, toast.duration || 3800);
    return () => clearTimeout(timer);
  }, [dispatch, toast.id, toast.duration]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ duration: 0.18 }}
      role="status"
      aria-live="polite"
      className={cn(
        'pointer-events-auto flex w-80 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-[var(--radius-lg)] border bg-bg-elevated p-3.5 shadow-lg',
        style.ringClass
      )}
    >
      <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', style.iconClass)} />
      <div className="min-w-0 flex-1">
        {toast.title ? (
          <p className="text-xs font-semibold text-text-primary">{toast.title}</p>
        ) : null}
        {toast.message ? (
          <p className="mt-0.5 text-xs text-text-secondary">{toast.message}</p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => dispatch(dismissToast(toast.id))}
        aria-label="Dismiss notification"
        className="rounded p-0.5 text-text-muted hover:bg-bg-subtle hover:text-text-primary cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  );
}

export function ToastContainer() {
  const toasts = useSelector((state) => state.ui.toasts);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col gap-2">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} />
        ))}
      </AnimatePresence>
    </div>
  );
}
