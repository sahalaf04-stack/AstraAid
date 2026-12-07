import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  MapPinOff,
  ShieldCheck,
  Clock,
  History,
  ArrowRight,
} from "lucide-react";

import { api } from "../services/api.js";
import usePolling from "../hooks/usePolling.js";
import { CategoryBadge, StatusBadge } from "../components/Badges.jsx";
import PendingList from "../components/PendingList.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { cache } from "../services/offlineStore.js";
import { STATUS_LABEL, formatDate } from "../constants.js";
import { useTranslation } from "react-i18next";

export default function EmergencyHistory() {
  const { t } = useTranslation();

  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  const { user } = useAuth();
  const [stale, setStale] = useState(false);
  const uid = user?.id;

  const load = useCallback(() => {
    api.myEmergencies()
      .then((d) => {
        setItems(d);
        setError("");
        setStale(false);

        if (uid) cache.set(`history_${uid}`, d);
      })
      .catch((e) => {
        const saved = e.network && uid
          ? cache.get(`history_${uid}`)
          : null;

        if (saved) {
          setItems(saved);
          setStale(true);
          setError("");
        } else if (!e.network) {
          setError(e.message);
        } else {
          setItems((cur) => cur ?? []);
        }
      });
  }, [uid]);

  usePolling(load, 8000);

  useEffect(() => {
    window.addEventListener("erescue:synced", load);

    return () => {
      window.removeEventListener("erescue:synced", load);
    };
  }, [load]);

  // Translate emergency status values.
  const translateStatus = (status) => {
    if (!status) return "";

    const key = `status${status.charAt(0) + status.slice(1).toLowerCase()}`;

    return t(key, STATUS_LABEL[status] || status);
  };

  return (
    <div className="astra-subpage astra-history-page">

      <div className="astra-subpage-orb astra-subpage-orb-one" />
      <div className="astra-subpage-orb astra-subpage-orb-two" />

      {/* Page heading */}
      <section className="astra-subpage-hero">
        <div>
          <span className="astra-subpage-label">
            <ShieldCheck size={16} />
            {t("historySafetySystem")}
          </span>

          <h1>{t("historyTitle")}</h1>

          <p>{t("historySubtitle")}</p>
        </div>

        <div className="astra-subpage-hero-icon">
          <History size={42} />
        </div>
      </section>

      {/* Offline information */}
      {stale && (
        <div className="astra-history-notice">
          <MapPinOff size={18} />
          <span>{t("historyOffline")}</span>
        </div>
      )}

      {/* Pending requests */}
      <section className="astra-history-pending">
        <PendingList />
      </section>

      {/* Error */}
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {/* Loading */}
      {items === null && !error && (
        <div className="astra-history-loading">
          <div className="astra-history-spinner" />
          <p>{t("historyLoading")}</p>
        </div>
      )}

      {/* Empty state */}
      {items && items.length === 0 && (
        <div className="astra-history-empty">
          <div className="astra-history-empty-icon">
            <History size={35} />
          </div>

          <h2>{t("historyEmptyTitle")}</h2>

          <p>{t("historyEmptyDescription")}</p>

          <Link
            to="/dashboard"
            className="astra-history-dashboard-btn"
          >
            {t("historyDashboard")}
            <ArrowRight size={17} />
          </Link>
        </div>
      )}

      {/* Emergency records */}
      {items && items.length > 0 && (
        <>
          <div className="astra-history-section-heading">
            <div>
              <span className="astra-subpage-label">
                <Clock size={15} />
                {t("historyActivity")}
              </span>

              <h2>{t("historyPreviousRequests")}</h2>
            </div>

            <span className="astra-history-count">
              {items.length}{" "}
              {items.length === 1
                ? t("historyRequest")
                : t("historyRequests")}
            </span>
          </div>

          <div className="astra-history-list">
            {items.map((h, index) => (
              <article
                className="astra-history-card"
                key={h.id}
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <div className="astra-history-card-top">
                  <CategoryBadge category={h.category} />
                  <StatusBadge status={h.status} />
                </div>

                <div className="astra-history-description">
                  {h.description || (
                    <span className="muted">
                      {t("historyNoDescription")}
                    </span>
                  )}
                </div>

                <div className="astra-history-meta">

                  <span>
                    <Clock size={15} />
                    {t("historyRaised", {
                      date: formatDate(h.created_at),
                    })}
                  </span>

                  {h.latitude != null ? (
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${h.latitude}&mlon=${h.longitude}#map=17/${h.latitude}/${h.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MapPin size={15} />
                      {h.latitude.toFixed(5)}, {h.longitude.toFixed(5)}
                    </a>
                  ) : (
                    <span>
                      <MapPinOff size={15} />
                      {t("historyLocationNotShared")}
                    </span>
                  )}

                </div>

                {/* Status history */}
                {h.status_history?.length > 0 && (
                  <details className="astra-history-details">
                    <summary>
                      <History size={16} />
                      {t("historyStatusHistory", {
                        count: h.status_history.length,
                      })}
                    </summary>

                    <ul className="astra-history-timeline">
                      {h.status_history.map((s, i) => (
                        <li key={i}>
                          <span className="astra-timeline-dot" />

                          <div>
                            <p>
                              <span>
                                {t("historyStatusChanged", "Status changed")}:
                              </span>{" "}

                              <strong>
                                {translateStatus(s.from_status)}
                              </strong>

                              {" → "}

                              <strong>
                                {translateStatus(s.to_status)}
                              </strong>
                            </p>

                            <small>
                              {formatDate(s.changed_at)}
                            </small>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}

              </article>
            ))}
          </div>
        </>
      )}

    </div>
  );
}