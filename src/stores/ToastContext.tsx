import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import type { ApiError } from '../types/api';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  title: string;
  detail?: string;
}

interface ToastContextValue {
  toasts: ToastItem[];
  notify: (toast: Omit<ToastItem, 'id'>) => void;
  notifySuccess: (title: string, detail?: string) => void;
  notifyApiError: (err: ApiError) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        dismiss(id);
      }, 5000);
    },
    [dismiss],
  );

  const notifySuccess = useCallback(
    (title: string, detail?: string) => {
      notify({ variant: 'success', title, detail });
    },
    [notify],
  );

  const notifyApiError = useCallback(
    (err: ApiError) => {
      notify({
        variant: 'error',
        title: `[${err.codigo}] ${err.mensaje}`,
        detail: err.detalle,
      });
    },
    [notify],
  );

  return (
    <ToastContext.Provider
      value={{ toasts, notify, notifySuccess, notifyApiError, dismiss }}
    >
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast debe usarse dentro de ToastProvider');
  return ctx;
}
