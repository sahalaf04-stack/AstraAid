import { useEffect, useState } from "react";
import { flushPending, getPending } from "../services/offlineStore.js";

// The list of alerts saved on this device for a user, kept up to date.
export function usePending(userId) {
  const [list, setList] = useState(() => (userId ? getPending(userId) : []));
  useEffect(() => {
    const refresh = () => setList(userId ? getPending(userId) : []);
    refresh();
    window.addEventListener("erescue:pending-changed", refresh);
    window.addEventListener("storage", refresh);
    return () => { window.removeEventListener("erescue:pending-changed", refresh); window.removeEventListener("storage", refresh); };
  }, [userId]);
  return list;
}

// Tries to send saved alerts when the app opens, when the connection returns, and every 15 seconds.
export function useOfflineSync(userId) {
  useEffect(() => {
    if (!userId) return undefined;
    const run = () => { if (getPending(userId).length) flushPending(userId); };
    run();
    const id = setInterval(run, 15000);
    window.addEventListener("online", run);
    return () => { clearInterval(id); window.removeEventListener("online", run); };
  }, [userId]);
}
