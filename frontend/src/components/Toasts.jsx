import { X } from "lucide-react";
import { CATEGORIES } from "../constants.js";

export default function Toasts({ items, onDismiss, onOpen }) {
  return (
    <div className="toasts" aria-live="polite">
      {items.map((t) => {
        const c = CATEGORIES[t.category];
        return (
          <div className="toast" key={t.id} style={{ borderLeftColor: c?.color }}>
            <button className="toast-main" onClick={() => onOpen(t.id)}>
              <strong>New {c?.short || ""} emergency</strong>
              <span>{t.full_name}</span>
            </button>
            <button className="icon-btn" onClick={() => onDismiss(t.id)} aria-label="Dismiss"><X size={16} /></button>
          </div>
        );
      })}
    </div>
  );
}
