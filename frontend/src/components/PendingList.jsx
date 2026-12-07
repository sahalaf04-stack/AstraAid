import { MessageSquareText, Send, Trash2 } from "lucide-react";
import { usePending } from "../hooks/usePending.js";
import { buildSmsLink, flushPending, removePending } from "../services/offlineStore.js";
import { CategoryBadge } from "./Badges.jsx";
import { CATEGORIES, formatDate } from "../constants.js";
import { useAuth } from "../context/AuthContext.jsx";

// Alerts saved on this device that have not reached the server yet.
export default function PendingList() {
  const { user } = useAuth();
  const pending = usePending(user?.id);
  if (!pending.length) return null;

  return (
    <section className="card pending">
      <h2>Waiting to send ({pending.length})</h2>
      <p className="muted">These alerts are saved on this device only. Administrators will not see them until they are sent.</p>
      <ul className="pending-list">
        {pending.map((p) => (
          <li key={p.clientId}>
            <div>
              <CategoryBadge category={p.category} />
              <span className="status status-pending">Not sent yet</span>
              <small>Pressed {formatDate(p.savedAt)}{p.payload.latitude != null ? " · location saved" : " · no location"}</small>
            </div>
            <div className="service-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => flushPending(user.id)}><Send size={14} /> Send now</button>
              {user?.emergency_contact && (
                <a className="btn btn-ghost btn-sm" href={buildSmsLink(user.emergency_contact, { name: user.full_name, categoryLabel: CATEGORIES[p.category].short, latitude: p.payload.latitude, longitude: p.payload.longitude })}>
                  <MessageSquareText size={14} /> SMS my contact
                </a>
              )}
              <button className="btn btn-ghost btn-sm" onClick={() => window.confirm("Discard this saved alert? It will never be sent.") && removePending(p.clientId)}><Trash2 size={14} /> Discard</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
