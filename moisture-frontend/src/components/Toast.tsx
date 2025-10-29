import { createContext, useContext, useState } from 'react';

type ToastMsg = {
  id: number;
  text: string;
  kind?: 'success' | 'error' | 'info';
};
const ToastCtx = createContext<{ push: (t: Omit<ToastMsg, 'id'>) => void }>({
  push: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastMsg[]>([]);
  function push(t: Omit<ToastMsg, 'id'>) {
    const id = Date.now() + Math.random();
    setItems((s) => [...s, { id, ...t }]);
    setTimeout(() => setItems((s) => s.filter((x) => x.id !== id)), 3000);
  }
  return (
    <ToastCtx.Provider value={{ push }}>
      {children}
      <div className="toast toast-end z-50">
        {items.map((m) => (
          <div
            key={m.id}
            className={`alert ${
              m.kind === 'error'
                ? 'alert-error'
                : m.kind === 'success'
                ? 'alert-success'
                : 'alert-info'
            }`}
          >
            <span>{m.text}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);
