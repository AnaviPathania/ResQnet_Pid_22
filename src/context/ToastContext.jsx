/* eslint-disable react-refresh/only-export-components */
// ---------- Context API: app-wide "pop-out" notifications ----------
// Any component can call useToast()("message", "type") to show a toast in
// the bottom-right corner, without prop-drilling a setter through every
// layout. This replaces jarring browser alert() calls used previously in
// Login.jsx, Contact.jsx, and EmergencySOS.jsx.

import { createContext, useCallback, useContext, useState } from "react";
import Toast from "../components/Toast.jsx";
import "../components/Toast.css";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // type: "success" | "error" | "emergency" | "info"
  const showToast = useCallback((message, type = "info", duration = 4000) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => dismissToast(id), duration);
  }, [dismissToast]);

  return (
    <ToastContext.Provider value={showToast}>
      {children}

      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        {toasts.map((t) => (
          <Toast key={t.id} message={t.message} type={t.type} onClose={() => dismissToast(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// useToast() returns the showToast FUNCTION itself, so call sites read as
// const showToast = useToast(); showToast("Saved!", "success");
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast() must be called from a component inside <ToastProvider>");
  }
  return ctx;
}
