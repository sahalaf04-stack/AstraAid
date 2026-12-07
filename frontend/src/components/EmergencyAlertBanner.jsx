import { BellRing, Eye } from "lucide-react";
import Avatar from "./Avatar.jsx";
import ContactActions from "./ContactActions.jsx";
import { ResponseBadge, StatusBadge } from "./Badges.jsx";
import { CATEGORIES, EMERGENCY_TITLE, formatDate } from "../constants.js";

// Prominent panel with every unread SOS. Shown above the tabs, so it stays visible in any dashboard section.
export default function EmergencyAlertBanner({ alerts, onView, onMarkRead, onMarkAll, onContacted }) {
  if (!alerts.length) return null;
  const shown = alerts.slice(0, 3);

  return (
    <section className="sos-banner" role="alert" aria-live="assertive">
      <div className="sos-banner-head">
        <BellRing size={22} />
        <strong>{alerts.length} new emergency {alerts.length > 1 ? "alerts" : "alert"}</strong>
        <button className="link-btn light" onClick={onMarkAll}>Mark all as read</button>
      </div>

      {shown.map((a) => {
        const c = CATEGORIES[a.category];
        const hasGps = a.latitude != null;
        return (
          <article className="sos-card" key={a.id} style={{ "--c": c?.color, "--soft": c?.soft }}>
            <div className="sos-card-title">{c && <c.Icon size={22} />} {EMERGENCY_TITLE[a.category] || "EMERGENCY"}</div>
            <div className="sos-card-body">
              <Avatar src={a.profile_photo} name={a.full_name} size={72} />
              <div className="sos-card-info">
                <strong>{a.full_name}</strong>
                <span>Phone: <a href={`tel:${a.phone}`}>{a.phone}</a></span>
                <span>GPS: {hasGps ? `${a.latitude.toFixed(6)}, ${a.longitude.toFixed(6)}` : "location not shared"}</span>
                <span>Location: {a.location_address || (hasGps ? "street address not available, see map" : "unavailable")}</span>
                <span>Time: {formatDate(a.created_at)}</span>
              </div>
              <div className="sos-card-status"><ResponseBadge status={a.status} /><StatusBadge status={a.status} /></div>
            </div>
            <div className="sos-card-actions">
              <ContactActions alert={a} compact onDone={onContacted} />
              <button className="btn btn-ghost btn-sm" onClick={() => onView(a.id)}><Eye size={14} /> View details &amp; map</button>
              <button className="link-btn" onClick={() => onMarkRead(a.id)}>Mark read</button>
            </div>
          </article>
        );
      })}
      {alerts.length > shown.length && <p className="sos-more">+ {alerts.length - shown.length} more unread in the list below</p>}
    </section>
  );
}
