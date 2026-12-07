import { useCallback, useRef, useState } from "react";
import { BellRing } from "lucide-react";
import { api } from "../services/api.js";
import usePolling from "../hooks/usePolling.js";
import { playBeep } from "../utils/alarm.js";
import { CategoryBadge } from "./Badges.jsx";
import { formatDate } from "../constants.js";

// Shows a notice on the user's dashboard when an administrator pressed "Ping Me" on their alert.
export default function AdminPingBanner() {
  const [items, setItems] = useState([]);
  const known = useRef(null);

  const load = useCallback(() => {
    api.myNotifications().then((d) => {
      const unread = d.items.filter((n) => !n.read);
      if (known.current === null) {
        known.current = new Set(unread.map((n) => n.id));
      } else {
        const fresh = unread.filter((n) => !known.current.has(n.id));
        if (fresh.length) {
          fresh.forEach((n) => known.current.add(n.id));
          playBeep();
          if (navigator.vibrate) navigator.vibrate([250, 120, 250]);
        }
      }
      setItems(unread);
    }).catch(() => {}); // offline or logged out: nothing to show
  }, []);
  usePolling(load, 5000, true, false);

  const dismiss = async (n) => {
    setItems((list) => list.filter((x) => x.id !== n.id));
    api.markNotificationRead(n.id).catch(() => {});
  };

  if (!items.length) return null;
  return (
    <div className="ping-stack" role="alert" aria-live="assertive">
      {items.map((n) => (
        <div className="ping" key={n.id}>
          <BellRing size={22} />
          <div>
            <strong>An administrator is trying to reach you</strong>
            <p>{n.message}</p>
            <small><CategoryBadge category={n.category} /> {formatDate(n.created_at)}</small>
          </div>
          <button className="btn btn-dark btn-sm" onClick={() => dismiss(n)}>Got it</button>
        </div>
      ))}
    </div>
  );
}
