import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode
} from "react";

export type ToastTone = "neutral" | "success" | "danger";

export interface ToastInput {
  title: string;
  description?: string;
  tone?: ToastTone;
  durationMs?: number;
}

interface ToastItem extends Required<Pick<ToastInput, "title" | "tone">> {
  id: number;
  description?: string;
  durationMs: number;
}

interface ToastContextValue {
  toast: (input: ToastInput) => number;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>.");
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<Map<number, number>>(new Map());

  const dismiss = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const scheduleDismiss = useCallback(
    (id: number, durationMs: number) => {
      if (durationMs <= 0) return;
      const timer = window.setTimeout(() => {
        dismiss(id);
      }, durationMs);
      timersRef.current.set(id, timer);
    },
    [dismiss]
  );

  const toast = useCallback(
    ({ title, description, tone = "neutral", durationMs = 4000 }: ToastInput) => {
      const id = nextIdRef.current++;
      setItems((prev) => [...prev, { id, title, description, tone, durationMs }]);
      scheduleDismiss(id, durationMs);
      return id;
    },
    [scheduleDismiss]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div
        className="gui-toast-viewport"
        role="region"
        aria-label="Notifications"
        aria-live="polite"
      >
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className={`gui-toast gui-toast--${item.tone}`}
            onMouseEnter={() => {
              const timer = timersRef.current.get(item.id);
              if (timer !== undefined) {
                window.clearTimeout(timer);
                timersRef.current.delete(item.id);
              }
            }}
            onMouseLeave={() => {
              scheduleDismiss(item.id, item.durationMs);
            }}
          >
            <div>
              <div className="gui-toast-title">{item.title}</div>
              {item.description && (
                <div className="gui-toast-desc">{item.description}</div>
              )}
            </div>
            <button
              type="button"
              className="gui-toast-close"
              aria-label={`Dismiss ${item.title}`}
              onClick={() => dismiss(item.id)}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
