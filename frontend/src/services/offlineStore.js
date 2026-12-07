import { api } from "./api.js";

// ---- Small cache of the last data seen, so pages still show something offline ----
export const cache = {
  get(key) { try { return JSON.parse(localStorage.getItem(`erescue_cache_${key}`)); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(`erescue_cache_${key}`, JSON.stringify(value)); } catch { /* storage full */ } },
};

// ---- Queue of SOS alerts that could not be sent because there was no network ----
const KEY = "erescue_pending_sos";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const write = (list) => {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("erescue:pending-changed"));
};

export function newClientId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export const getPending = (userId) => read().filter((p) => p.userId === userId);

export function queueSos({ userId, clientId, slug, category, payload, savedAt }) {
  const list = read().filter((p) => p.clientId !== clientId);
  write([...list, { userId, clientId, slug, category, payload, savedAt, attempts: 0 }]);
}

export const removePending = (clientId) => write(read().filter((p) => p.clientId !== clientId));

let flushing = false;
// Sends saved alerts one by one. Returns how many were delivered.
export async function flushPending(userId) {
  if (flushing) return 0;
  flushing = true;
  let sent = 0;
  try {
    for (const item of getPending(userId)) {
      try {
        await api.sendSos(item.slug, { ...item.payload, client_id: item.clientId, client_time: item.savedAt });
        removePending(item.clientId);
        sent += 1;
      } catch (e) {
        const rejected = e.status && e.status >= 400 && e.status < 500 && e.status !== 401 && e.status !== 429;
        if (rejected) removePending(item.clientId); // the server will never accept this one
        else break; // offline, server busy or logged out: try again later
      }
    }
  } finally {
    flushing = false;
  }
  if (sent) window.dispatchEvent(new Event("erescue:synced"));
  return sent;
}

// SMS works without mobile data, so it is a real fallback when there is no internet.
export function buildSmsLink(contact, { name, categoryLabel, latitude, longitude }) {
  const where = latitude != null ? `My location: https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}` : "My location is unavailable.";
  const body = `EMERGENCY (${categoryLabel}). ${name} needs help. ${where} Sent from AstraAid.`;
  return `sms:${contact}?&body=${encodeURIComponent(body)}`;
}
