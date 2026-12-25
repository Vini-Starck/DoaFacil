import { useEffect, useRef, useState } from "react";

let notify = () => {};

/** Mostra um aviso rápido. type: "success" | "error" */
export const toast = (text, type = "success") => notify({ text, type });

export default function Toaster() {
  const [message, setMessage] = useState(null);
  const ref = useRef(null);
  notify = setMessage;

  useEffect(() => {
    if (!message) return;
    // Popover coloca o aviso acima de um <dialog> aberto.
    const el = ref.current;
    el.showPopover?.();
    const timer = setTimeout(() => setMessage(null), 5000);
    return () => {
      clearTimeout(timer);
      if (el.isConnected) el.hidePopover?.();
    };
  }, [message]);

  return (
    <div aria-live="polite">
      {message && (
        <div ref={ref} popover="manual" className={`toast ${message.type}`}>
          {message.text}
        </div>
      )}
    </div>
  );
}
