import { useCallback, useEffect, useRef, useState } from "react";
import { Activity, ArrowLeft, Bell, BellRing, Download, ExternalLink, Loader2, RefreshCw, Users, Volume2, VolumeX } from "lucide-react";
import { api } from "../services/api.js";
import usePolling from "../hooks/usePolling.js";
import Avatar from "../components/Avatar.jsx";
import MapView from "../components/MapView.jsx";
import Toasts from "../components/Toasts.jsx";
import ContactActions from "../components/ContactActions.jsx";
import EmergencyAlertBanner from "../components/EmergencyAlertBanner.jsx";
import { CategoryBadge, ResponseBadge, StatusBadge } from "../components/Badges.jsx";
import { audioReady, isMuted, playAlarm, setMuted, unlockAudio } from "../utils/alarm.js";
import { CATEGORIES, CATEGORY_LIST, EMERGENCY_TITLE, STATUSES, STATUS_LABEL, formatDate } from "../constants.js";

const POLL_MS = 3000;
const BASE_TITLE = document.title;

// System notification (only when the admin is in another tab or window)
function showBrowserNotification(alerts) {
  if (typeof Notification === "undefined" || Notification.permission !== "granted" || !document.hidden) return;
  alerts.forEach((a) => {
    try {
      new Notification(`${EMERGENCY_TITLE[a.category] || "EMERGENCY"}: ${a.full_name}`, { body: `Phone: ${a.phone}`, tag: a.id, requireInteraction: true });
    } catch { /* not supported */ }
  });
}

export default function AdminDashboard() {
  const [tab, setTab] = useState("emergencies");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [alerts, setAlerts] = useState(null);
  const [latest, setLatest] = useState([]); // newest alerts regardless of filters (drives the unread panel)
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [freshIds, setFreshIds] = useState([]);
  const [lastSync, setLastSync] = useState(null);
  const [muted, setMutedState] = useState(isMuted());
  const [audioOk, setAudioOk] = useState(audioReady());
  const [notifPerm, setNotifPerm] = useState(typeof Notification !== "undefined" ? Notification.permission : "unsupported");
  const known = useRef(null); // ids already seen; null until the first load finishes, so old alerts never trigger the sound

  const filters = useRef({ category, status, selectedId });
  filters.current = { category, status, selectedId };

  const refresh = useCallback(async () => {
    const { category: c, status: s, selectedId: sel } = filters.current;
    try {
      const [list, st, all] = await Promise.all([
        api.adminEmergencies({ category: c, status: s }),
        api.adminStats(),
        // Unfiltered newest alerts, so notifications fire whichever filter is active
        c || s ? api.adminEmergencies({ limit: 50 }) : Promise.resolve(null),
      ]);
      setAlerts(list); setStats(st); setError(""); setLastSync(new Date());

      const source = all || list;
      setLatest(source);
      if (known.current === null) {
        known.current = new Set(source.map((a) => a.id));
      } else {
        const fresh = source.filter((a) => !known.current.has(a.id));
        if (fresh.length) {
          fresh.forEach((a) => known.current.add(a.id));
          setToasts((t) => [...fresh.map((a) => ({ id: a.id, category: a.category, full_name: a.full_name })), ...t].slice(0, 4));
          setFreshIds((ids) => [...ids, ...fresh.map((a) => a.id)]);
          setTimeout(() => setFreshIds((ids) => ids.filter((i) => !fresh.some((a) => a.id === i))), 15000);
          playAlarm();                 // only for alerts that arrived just now
          showBrowserNotification(fresh);
        }
      }
      if (sel) setDetail(await api.adminEmergency(sel));
    } catch (e) {
      setError(e.message);
    }
  }, []);

  // Keeps polling even when this tab is in the background, so alerts are not missed
  usePolling(refresh, POLL_MS, true, false);
  useEffect(() => { refresh(); }, [category, status, refresh]);

  // Sound state: browsers need one click before audio may play
  useEffect(() => {
    const id = setInterval(() => setAudioOk(audioReady()), 1000);
    return () => clearInterval(id);
  }, []);

  const unread = latest.filter((a) => !a.admin_seen);
  const unreadCount = Math.max(stats?.unread_count ?? 0, unread.length);

  // Flash the browser tab title while there are unread alerts
  useEffect(() => {
    if (unreadCount === 0) { document.title = BASE_TITLE; return undefined; }
    let on = true;
    const id = setInterval(() => { document.title = on ? `(${unreadCount}) NEW SOS ALERT` : BASE_TITLE; on = !on; }, 1000);
    return () => { clearInterval(id); document.title = BASE_TITLE; };
  }, [unreadCount]);
  useEffect(() => () => { document.title = BASE_TITLE; }, []);

  const patchLocal = (id, patch) => {
    const apply = (list) => (list ? list.map((a) => (a.id === id ? { ...a, ...patch } : a)) : list);
    setAlerts(apply); setLatest(apply);
  };
  const markSeen = (id) => { patchLocal(id, { admin_seen: true }); api.adminMarkSeen(id).catch(() => {}); };
  const markAllSeen = () => {
    setLatest((l) => l.map((a) => ({ ...a, admin_seen: true })));
    setAlerts((l) => (l ? l.map((a) => ({ ...a, admin_seen: true })) : l));
    api.adminMarkAllSeen().then(refresh).catch(() => {});
  };
  const onContacted = (updated) => {
    patchLocal(updated.id, updated);
    if (filters.current.selectedId === updated.id) setDetail(updated);
    refresh();
  };

  const open = async (id) => {
    setTab("emergencies"); setSelectedId(id); filters.current.selectedId = id;
    if (latest.some((a) => a.id === id && !a.admin_seen)) markSeen(id);
    try { setDetail(await api.adminEmergency(id)); } catch (e) { setError(e.message); }
    setToasts((t) => t.filter((x) => x.id !== id));
  };

  const catCount = (k) => stats?.by_category[k] ?? 0;

  const enableSound = async () => { const ok = await unlockAudio(); setAudioOk(ok); if (ok) playAlarm(1.2); };
  const toggleMute = () => { setMuted(!muted); setMutedState(!muted); };
  const askNotifications = async () => { setNotifPerm(await Notification.requestPermission()); };

  return (
    <div className="admin astra-admin container-wide">
      <Toasts items={toasts} onDismiss={(id) => setToasts((t) => t.filter((x) => x.id !== id))} onOpen={open} />

      <div className="admin-head">
        <div>
          <h1>Emergency monitor</h1>
          <p className="muted live"><span className="live-dot" /> Live: refreshes every {POLL_MS / 1000}s{lastSync && ` (last update ${lastSync.toLocaleTimeString()})`}</p>
        </div>
        <div className="admin-head-right">
          <div className="admin-tools">
            {!audioOk && !muted && <button className="btn btn-sm sound-warn" onClick={enableSound}><VolumeX size={16} /> Enable alert sound</button>}
            <button className="btn btn-ghost btn-sm" onClick={toggleMute}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />} Sound {muted ? "off" : "on"}</button>
            <button className="btn btn-ghost btn-sm" onClick={enableSound}>Test sound</button>
            {notifPerm === "default" && <button className="btn btn-ghost btn-sm" onClick={askNotifications}><BellRing size={16} /> Desktop alerts</button>}
          </div>
          <div className="tabs">
            <button className={tab === "emergencies" ? "active" : ""} onClick={() => setTab("emergencies")}>
              <Activity size={16} /> Emergencies {unreadCount > 0 && <span className="tab-badge">{unreadCount}</span>}
            </button>
            <button className={tab === "users" ? "active" : ""} onClick={() => setTab("users")}><Users size={16} /> Registered users</button>
            <button className={tab === "responders" ? "active" : ""} onClick={() => setTab("responders")}><Activity size={16} /> Responders</button>
          </div>
        </div>
      </div>

      <EmergencyAlertBanner alerts={unread} onView={open} onMarkRead={markSeen} onMarkAll={markAllSeen} onContacted={onContacted} />

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stat-grid">
        <div className="stat"><span>Registered users</span><strong>{stats?.total_users ?? "-"}</strong></div>
        <div className="stat"><span>Total emergencies</span><strong>{stats?.total_emergencies ?? "-"}</strong></div>
        {CATEGORY_LIST.map((c) => (
          <div className="stat" key={c.key} style={{ borderTopColor: c.color }}>
            <span><c.Icon size={14} color={c.color} /> {c.short}</span><strong>{catCount(c.key)}</strong>
          </div>
        ))}
      </div>

      {tab === "users" ? (
        <UsersPanel onOpenAlert={open} />
      ) : tab === "responders" ? (
        <RespondersPanel />
      ) : (
        <>
          <div className="filters">
            <div className="chips" role="group" aria-label="Filter by category">
              <button className={!category ? "chip active" : "chip"} onClick={() => setCategory("")}>All emergencies</button>
              {CATEGORY_LIST.map((c) => (
                <button key={c.key} className={category === c.key ? "chip active" : "chip"} style={category === c.key ? { background: c.color, borderColor: c.color } : undefined} onClick={() => setCategory(category === c.key ? "" : c.key)}>
                  <c.Icon size={14} /> {c.short} ({catCount(c.key)})
                </button>
              ))}
            </div>
            <div className="chips" role="group" aria-label="Filter by status">
              <button className={!status ? "chip active" : "chip"} onClick={() => setStatus("")}>Any status</button>
              {STATUSES.map((s) => (
                <button key={s} className={status === s ? "chip active" : "chip"} onClick={() => setStatus(status === s ? "" : s)}>
                  {STATUS_LABEL[s]} ({stats?.by_status[s] ?? 0})
                </button>
              ))}
            </div>
          </div>

          <div className={`admin-grid ${selectedId ? "has-detail" : ""}`}>
            <section className="alert-list">
              {alerts === null && <div className="page-loading">Loadingâ€¦</div>}
              {alerts && alerts.length === 0 && <div className="card empty"><p>No emergencies match these filters.</p></div>}
              {alerts && alerts.map((a) => (
                <div key={a.id} className={`alert-item ${selectedId === a.id ? "selected" : ""} ${!a.admin_seen ? "unread" : ""} ${freshIds.includes(a.id) ? "fresh" : ""}`} style={{ borderLeftColor: CATEGORIES[a.category]?.color }}>
                  <button className="alert-row" onClick={() => open(a.id)}>
                    <Avatar src={a.profile_photo} name={a.full_name} size={52} />
                    <div className="alert-row-main">
                      <div className="row-between"><strong>{!a.admin_seen && <span className="new-dot" title="Unread" />}{a.full_name}</strong><StatusBadge status={a.status} /></div>
                      <div className="row-between"><CategoryBadge category={a.category} /><small>{formatDate(a.created_at)}</small></div>
                      <small className="clip">{a.description || "No description"}</small>
                    </div>
                  </button>
                  <div className="alert-item-actions">
                    <ResponseBadge status={a.status} />
                    <ContactActions alert={a} compact onDone={onContacted} />
                  </div>
                </div>
              ))}
            </section>

            <section className="detail">
              {!selectedId && (
                <div className="card empty"><Bell size={26} /><p>Select an emergency to see the person, location and status controls.</p></div>
              )}
              {selectedId && !detail && <div className="page-loading">Loadingâ€¦</div>}
              {selectedId && detail && <Detail key={detail.id} alert={detail} onBack={() => { setSelectedId(null); setDetail(null); }} onChanged={(d) => { setDetail(d); patchLocal(d.id, d); refresh(); }} onContacted={onContacted} />}
            </section>
          </div>
        </>
      )}
    </div>
  );
}

function Detail({ alert, onBack, onChanged, onContacted }) {
  const [next, setNext] = useState(alert.status);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [voiceUrl, setVoiceUrl] = useState("");
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const a = alert;
  const c = CATEGORIES[a.category];

  useEffect(() => { setNext(a.status); }, [a.status]);

  // Fetch the private recording through the authenticated admin API.
  useEffect(() => {
    let cancelled = false;
    let objectUrl = "";

    setVoiceUrl("");
    setVoiceError("");

    if (!a.has_voice_recording) {
      setVoiceLoading(false);
      return undefined;
    }

    setVoiceLoading(true);
    api.adminVoiceRecording(a.id)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setVoiceUrl(objectUrl);
      })
      .catch((e) => {
        if (!cancelled) setVoiceError(e.message || "Could not load the voice recording.");
      })
      .finally(() => {
        if (!cancelled) setVoiceLoading(false);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [a.id, a.has_voice_recording]);

  const update = async () => {
    setBusy(true); setErr("");
    try { onChanged(await api.adminUpdateStatus(a.id, next)); } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="card detail-card">
      <button className="link-btn back" onClick={onBack}><ArrowLeft size={16} /> Back to list</button>
      <div className="detail-banner" style={{ background: c?.color }}>{c && <c.Icon size={20} />} {EMERGENCY_TITLE[a.category]}</div>
      <div className="detail-top" style={{ borderLeftColor: c?.color }}>
        <Avatar src={a.profile_photo} name={a.full_name} size={96} />
        <div>
          <h2>{a.full_name}</h2>
          <div className="row-gap"><CategoryBadge category={a.category} /><ResponseBadge status={a.status} /><StatusBadge status={a.status} /></div>
          <small className="muted">Raised {formatDate(a.created_at)}</small>
        </div>
      </div>

      <ContactActions alert={a} onDone={onContacted} />

      <h3>Emergency description</h3>
      <p>{a.description || <span className="muted">No description provided.</span>}</p>

      <h3>Voice recording</h3>
      {!a.has_voice_recording ? (
        <p className="muted">No voice recording was uploaded for this emergency.</p>
      ) : voiceLoading ? (
        <p className="muted"><Loader2 size={15} className="spin" /> Loading voice recordingâ€¦</p>
      ) : voiceError ? (
        <div className="alert alert-error">{voiceError}</div>
      ) : voiceUrl ? (
        <div className="voice-recording">
          <audio controls preload="metadata" src={voiceUrl}>
            Your browser does not support audio playback.
          </audio>
          <a
            className="link-btn"
            href={voiceUrl}
            download={`emergency-${a.id}-voice.${getAudioExtension(a.voice_recording_content_type)}`}
          >
            <Download size={14} /> Download recording
          </a>
        </div>
      ) : (
        <p className="muted">The recording is not available.</p>
      )}

      <dl className="dl">
        <div><dt>Phone</dt><dd><a href={`tel:${a.phone}`}>{a.phone}</a></dd></div>
        <div><dt>Email</dt><dd><a href={`mailto:${a.email}`}>{a.email}</a></dd></div>
        <div><dt>Emergency contact</dt><dd><a href={`tel:${a.emergency_contact}`}>{a.emergency_contact}</a></dd></div>
        <div><dt>Blood group</dt><dd>{a.blood_group || "Not provided"}</dd></div>
        <div className="span-2"><dt>Residential address</dt><dd>{a.address || "Not provided"}</dd></div>
        {a.client_time && Math.abs(new Date(a.created_at) - new Date(a.client_time)) > 60000 && (
          <div className="span-2"><dt>Sent late</dt><dd>The user pressed SOS at {formatDate(a.client_time)} on their device (no connection). It reached the server at {formatDate(a.created_at)}.</dd></div>
        )}
        <div className="span-2"><dt>GPS location</dt><dd>{a.latitude != null ? `${a.latitude.toFixed(6)}, ${a.longitude.toFixed(6)}` : "Unavailable: the user did not share GPS"}</dd></div>
        {a.latitude != null && (
          <div className="span-2"><dt>Incident address (from GPS)</dt><dd>{a.location_address || "Street address not available yet. See the map."}</dd></div>
        )}
        <div className="span-2"><dt>Admin response</dt><dd>{a.responded_at ? `Responded by ${a.responded_by} at ${formatDate(a.responded_at)}` : "No response yet (Pending)"}</dd></div>
      </dl>

      <MapView latitude={a.latitude} longitude={a.longitude} category={a.category} />
      <SmartDispatch alert={a} onChanged={onChanged} />
      {a.latitude != null && (
        <a className="link-btn" href={`https://www.openstreetmap.org/?mlat=${a.latitude}&mlon=${a.longitude}#map=17/${a.latitude}/${a.longitude}`} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Open in OpenStreetMap</a>
      )}

      <h3>Update status</h3>
      <div className="status-form">
        <select value={next} onChange={(e) => setNext(e.target.value)}>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
        <button className="btn btn-dark" onClick={update} disabled={busy || next === a.status}>
          {busy ? <Loader2 size={16} className="spin" /> : <RefreshCw size={16} />} Save status
        </button>
      </div>
      <small className="muted">&ldquo;Dispatched&rdquo; is an administrative status in this prototype. It does not send any real emergency vehicle.</small>
      {err && <div className="alert alert-error">{err}</div>}

      <h3>Status history</h3>
      {a.status_history.length === 0 ? <p className="muted">No changes yet. Created as New.</p> : (
        <ul className="timeline">
          {[...a.status_history].reverse().map((s, i) => (
            <li key={i}>{STATUS_LABEL[s.from_status]} to <strong>{STATUS_LABEL[s.to_status]}</strong><small>{formatDate(s.changed_at)} by {s.changed_by}</small></li>
          ))}
        </ul>
      )}

      {a.contact_log.length > 0 && (
        <>
          <h3>Contact log</h3>
          <ul className="timeline">
            {[...a.contact_log].reverse().map((l, i) => (
              <li key={i}><strong>{l.action === "PING" ? "Ping sent to user" : "Call placed"}</strong><small>{formatDate(l.at)} by {l.by}</small></li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function getAudioExtension(contentType = "") {
  const type = contentType.toLowerCase();
  if (type.includes("ogg")) return "ogg";
  if (type.includes("mp4")) return "mp4";
  if (type.includes("mpeg") || type.includes("mp3")) return "mp3";
  if (type.includes("wav")) return "wav";
  return "webm";
}

function UsersPanel({ onOpenAlert }) {
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");
  const [sel, setSel] = useState(null);

  useEffect(() => { api.adminUsers().then(setUsers).catch((e) => setError(e.message)); }, []);
  const openUser = (id) => api.adminUser(id).then(setSel).catch((e) => setError(e.message));

  return (
    <div className={`admin-grid ${sel ? "has-detail" : ""}`}>
      <section className="alert-list">
        {error && <div className="alert alert-error">{error}</div>}
        {users === null && !error && <div className="page-loading">Loadingâ€¦</div>}
        {users && users.length === 0 && <div className="card empty"><p>No registered users yet.</p></div>}
        {users && users.map((u) => (
          <button key={u.id} className={`alert-row ${sel?.id === u.id ? "selected" : ""}`} onClick={() => openUser(u.id)}>
            <Avatar src={u.profile_photo} name={u.full_name} size={52} />
            <div className="alert-row-main">
              <div className="row-between"><strong>{u.full_name}</strong><small>{u.emergency_count} alert{u.emergency_count === 1 ? "" : "s"}</small></div>
              <small>{u.email}</small>
              <small>{u.phone}</small>
            </div>
          </button>
        ))}
      </section>
      <section className="detail">
        {!sel ? <div className="card empty"><Users size={26} /><p>Select a user to see their profile and emergency history.</p></div> : (
          <div className="card detail-card">
            <div className="detail-top">
              <Avatar src={sel.profile_photo} name={sel.full_name} size={96} />
              <div><h2>{sel.full_name}</h2><small className="muted">Registered {formatDate(sel.created_at)}</small></div>
            </div>
            <dl className="dl">
              <div><dt>Email</dt><dd>{sel.email}</dd></div>
              <div><dt>Phone</dt><dd>{sel.phone}</dd></div>
              <div><dt>Emergency contact</dt><dd>{sel.emergency_contact}</dd></div>
              <div><dt>Blood group</dt><dd>{sel.blood_group || "Not provided"}</dd></div>
              <div className="span-2"><dt>Address</dt><dd>{sel.address}</dd></div>
            </dl>
            <h3>Emergency history ({sel.emergencies.length})</h3>
            {sel.emergencies.length === 0 && <p className="muted">No emergencies raised.</p>}
            <ul className="mini-list">
              {sel.emergencies.map((e) => (
                <li key={e.id}>
                  <button className="link-btn" onClick={() => onOpenAlert(e.id)}><CategoryBadge category={e.category} /> <small>{formatDate(e.created_at)}</small></button>
                  <StatusBadge status={e.status} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}



function RespondersPanel() {
  const SPECIALIZATIONS = [
    "MEDICAL",
    "FIRE",
    "ACCIDENT",
    "POLICE",
  ];

  const [responders, setResponders] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    specializations: ["MEDICAL"],
    available: true,
  });

  const loadResponders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await api.adminResponders();

      setResponders(
        Array.isArray(result)
          ? result
          : result?.responders || []
      );
    } catch (e) {
      setError(e.message || "Could not load responders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadResponders();
  }, [loadResponders]);

  const changeField = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const toggleSpecialization = (value) => {
    setForm((current) => {
      const selected = current.specializations.includes(value);

      return {
        ...current,
        specializations: selected
          ? current.specializations.filter((item) => item !== value)
          : [...current.specializations, value],
      };
    });
  };

  const createResponder = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (form.specializations.length === 0) {
      setError("Select at least one responder specialization.");
      return;
    }

    setSaving(true);

    try {
      await api.adminCreateResponder({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        specializations: form.specializations,
        available: form.available,
      });

      setSuccess("Responder account created successfully.");

      setForm({
        full_name: "",
        email: "",
        phone: "",
        password: "",
        specializations: ["MEDICAL"],
        available: true,
      });

      await loadResponders();
    } catch (e) {
      setError(e.message || "Could not create responder.");
    } finally {
      setSaving(false);
    }
  };

  const locationText = (responder) => {
    const location =
      responder.current_location ||
      responder.location ||
      null;

    if (!location) return "Location not shared";

    const latitude = location.latitude ?? location.lat;
    const longitude = location.longitude ?? location.lng;

    if (latitude == null || longitude == null) {
      return "Location not shared";
    }

    return `${Number(latitude).toFixed(6)}, ${Number(longitude).toFixed(6)}`;
  };

  const locationUpdated = (responder) => {
    const location =
      responder.current_location ||
      responder.location ||
      null;

    const updatedAt =
      location?.updated_at ||
      responder.location_updated_at;

    return updatedAt ? formatDate(updatedAt) : "Not available";
  };

  return (
    <div className="responder-management">

      <section className="card detail-card">
        <div className="row-between">
          <div>
            <h2>Create responder account</h2>
            <p className="muted">
              Create accounts for emergency response personnel.
            </p>
          </div>

          <Users size={25} />
        </div>

        <form onSubmit={createResponder}>
          <div className="form-grid">

            <label>
              Full name
              <input
                name="full_name"
                value={form.full_name}
                onChange={changeField}
                placeholder="Responder full name"
                required
                maxLength={100}
              />
            </label>

            <label>
              Email address
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={changeField}
                placeholder="responder@example.com"
                required
              />
            </label>

            <label>
              Phone number
              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={changeField}
                placeholder="Phone number"
                required
              />
            </label>

            <label>
              Temporary password
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={changeField}
                placeholder="Create login password"
                required
                minLength={8}
                maxLength={128}
              />
            </label>

          </div>

          <h3>Specialization</h3>

          <div className="chips">
            {SPECIALIZATIONS.map((item) => (
              <label
                key={item}
                className="chip"
                style={{ cursor: "pointer" }}
              >
                <input
                  type="checkbox"
                  checked={form.specializations.includes(item)}
                  onChange={() => toggleSpecialization(item)}
                />
                {item}
              </label>
            ))}
          </div>

          <label className="row-gap" style={{ marginTop: 16 }}>
            <input
              type="checkbox"
              name="available"
              checked={form.available}
              onChange={changeField}
            />
            Available for emergency assignments
          </label>

          <button
            className="btn btn-dark"
            type="submit"
            disabled={saving}
            style={{ marginTop: 18 }}
          >
            {saving ? (
              <Loader2 size={16} className="spin" />
            ) : (
              <Users size={16} />
            )}
            Create responder
          </button>
        </form>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-ok">{success}</div>}
      </section>

      <section className="card detail-card" style={{ marginTop: 22 }}>
        <div className="row-between">
          <div>
            <h2>Registered responders</h2>
            <p className="muted">
              Responder availability and latest shared GPS location.
            </p>
          </div>

          <button
            className="btn btn-ghost btn-sm"
            onClick={loadResponders}
            disabled={loading}
          >
            <RefreshCw
              size={15}
              className={loading ? "spin" : ""}
            />
            Refresh
          </button>
        </div>

        {loading && responders === null && (
          <div className="page-loading">
            Loading responders...
          </div>
        )}

        {responders && responders.length === 0 && (
          <div className="card empty">
            <Users size={26} />
            <p>No responders registered yet.</p>
          </div>
        )}

        {responders && responders.length > 0 && (
          <div className="responder-list">
            {responders.map((r) => (
              <article
                className="alert-item"
                key={r.id || r._id || r.email}
              >
                <div className="alert-row">
                  <Avatar
                    name={r.full_name}
                    size={52}
                  />

                  <div className="alert-row-main">
                    <div className="row-between">
                      <strong>{r.full_name}</strong>

                      <span className={`status-badge ${
                        r.available ? "status-success" : "status-muted"
                      }`}>
                        {r.available ? "Available" : "Unavailable"}
                      </span>
                    </div>

                    <small>{r.email}</small>
                    <small>{r.phone || "No phone number"}</small>

                    <div className="row-gap" style={{ marginTop: 8 }}>
                      {(r.specializations || []).map((s) => (
                        <span className="chip" key={s}>{s}</span>
                      ))}
                    </div>

                    <small>
                      GPS: {locationText(r)}
                    </small>

                    <small>
                      Last location update: {locationUpdated(r)}
                    </small>

                    <small>
                      Account: {r.active === false ? "Inactive" : "Active"}
                    </small>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
function SmartDispatch({ alert, onChanged }) {
  const [recommendations, setRecommendations] = useState([]);
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const emergencyId = alert.id || alert._id;

  const loadTracking = async () => {
    try {
      const data = await api.adminEmergencyTracking(emergencyId);
      setTracking(data);
    } catch (err) {
      console.error("Tracking error:", err);
    }
  };

  useEffect(() => {
    loadTracking();

    const timer = setInterval(loadTracking, 5000);

    return () => clearInterval(timer);
  }, [emergencyId]);

  const findResponders = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const data = await api.adminDispatchRecommendations(emergencyId);

      setRecommendations(data.recommendations || []);

      if (!data.recommendations?.length) {
        setMessage(
          "No suitable nearby responders found. Check responder availability and GPS."
        );
      }
    } catch (err) {
      setError(err.message || "Unable to find responders.");
    } finally {
      setLoading(false);
    }
  };

  const assignResponder = async (responder) => {
    const confirmed = window.confirm(
      `Assign ${responder.full_name} to this emergency?`
    );

    if (!confirmed) return;

    setAssigning(true);
    setError("");
    setMessage("");

    try {
      const result = await api.adminAssignResponder(
        emergencyId,
        responder.id
      );

      setMessage(result.message || "Responder assigned successfully.");
      setRecommendations([]);

      await loadTracking();
      onChanged?.();
    } catch (err) {
      setError(err.message || "Responder assignment failed.");
    } finally {
      setAssigning(false);
    }
  };

  const responder = tracking?.responder;
  const location = responder?.location;

  return (
    <section className="card" style={{ marginTop: 20, padding: 18 }}>
      <h3>🚑 Smart Dispatch</h3>

      <p>
        Find and assign the nearest available responder for this emergency.
      </p>

      {responder ? (
        <div style={{ marginBottom: 16 }}>
          <h4>Assigned Responder</h4>

          <p>
            <strong>Name:</strong> {responder.name}
          </p>

          <p>
            <strong>Assignment Status:</strong>{" "}
            {responder.assignment_status || "ASSIGNED"}
          </p>

          {location?.latitude != null &&
            location?.longitude != null && (
              <>
                <p>
                  <strong>Latitude:</strong> {location.latitude}
                </p>

                <p>
                  <strong>Longitude:</strong> {location.longitude}
                </p>

                <a
                  href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  View Responder Location
                </a>
              </>
            )}

          <p style={{ fontSize: 12, opacity: 0.7 }}>
            Tracking refreshes every 5 seconds.
          </p>
        </div>
      ) : (
        <>
          <p>No responder assigned yet.</p>

          <button
            type="button"
            onClick={findResponders}
            disabled={loading || assigning}
          >
            {loading ? "Finding Responders..." : "Find Nearby Responders"}
          </button>
        </>
      )}

      {error && (
        <p style={{ color: "red", marginTop: 12 }}>{error}</p>
      )}

      {message && (
        <p style={{ color: "green", marginTop: 12 }}>{message}</p>
      )}

      {recommendations.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <h4>Recommended Responders</h4>

          {recommendations.map((item) => (
            <div
              key={item.id}
              style={{
                border: "1px solid var(--border, #ccc)",
                borderRadius: 10,
                padding: 14,
                marginBottom: 10,
              }}
            >
              <strong>{item.full_name}</strong>

              <p>Phone: {item.phone}</p>

              <p>Distance: {item.distance_km} km</p>

              <p>
                Specialization: {item.specializations?.join(", ")}
              </p>

              <button
                type="button"
                onClick={() => assignResponder(item)}
                disabled={assigning}
              >
                {assigning ? "Assigning..." : "Assign Responder"}
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}