import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  XCircle,
  Radio,
  UserRound,
  Siren,
} from "lucide-react";

import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import MapView from "../components/MapView.jsx";

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleString();
}

function categoryName(value) {
  return String(value || "Emergency").toUpperCase();
}

export default function ResponderDashboard() {
  const { responder, setResponder } = useAuth();

  const [assignments, setAssignments] = useState([]);
  const [available, setAvailable] = useState(
    responder?.available ?? false
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [gpsStatus, setGpsStatus] = useState("GPS not active");

  const watchRef = useRef(null);
  const lastSentRef = useRef(0);

  const loadAssignments = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);

    try {
      const [rows, profile] = await Promise.all([
        api.responderAssignments(),
        api.responderMe(),
      ]);

      setAssignments(Array.isArray(rows) ? rows : []);
      setResponder(profile);
      setAvailable(Boolean(profile.available));
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load assignments.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [setResponder]);

  useEffect(() => {
    loadAssignments();

    const timer = setInterval(() => {
      loadAssignments(true);
    }, 5000);

    return () => clearInterval(timer);
  }, [loadAssignments]);

  const changeAvailability = async () => {
    const next = !available;

    try {
      setError("");
      setMessage("");

      const result = await api.responderAvailability(next);

      setAvailable(Boolean(result.available));

      setResponder((old) =>
        old
          ? { ...old, available: Boolean(result.available) }
          : old
      );

      setMessage(
        next
          ? "You are now available for emergency assignments."
          : "You are now unavailable for new assignments."
      );
    } catch (err) {
      setError(err.message || "Could not update availability.");
    }
  };

  const decideAssignment = async (emergencyId, decision) => {
    const confirmed = window.confirm(
      decision === "ACCEPT"
        ? "Accept this emergency assignment?"
        : "Reject this emergency assignment?"
    );

    if (!confirmed) return;

    setBusyId(emergencyId);
    setError("");
    setMessage("");

    try {
      await api.responderAssignmentDecision(
        emergencyId,
        decision
      );

      setMessage(
        decision === "ACCEPT"
          ? "Emergency assignment accepted."
          : "Emergency assignment rejected."
      );

      await loadAssignments(true);
    } catch (err) {
      setError(err.message || "Unable to update assignment.");
    } finally {
      setBusyId("");
    }
  };

  const acceptedAssignments = assignments.filter(
    (item) =>
      item.assignment_status === "ACCEPTED" &&
      !["RESOLVED", "CANCELLED"].includes(item.status)
  );

  const acceptedAssignmentIds = acceptedAssignments
    .map((item) => item.id)
    .filter(Boolean)
    .join(",");

  useEffect(() => {
    const activeIds = acceptedAssignmentIds
      ? acceptedAssignmentIds.split(",")
      : [];

    if (!available && activeIds.length === 0) {
      if (watchRef.current !== null) {
        navigator.geolocation?.clearWatch(watchRef.current);
        watchRef.current = null;
      }

      lastSentRef.current = 0;
      setGpsStatus("GPS sharing inactive. Set yourself Available.");

      return;
    }

    if (!navigator.geolocation) {
      setGpsStatus("GPS is not supported by this browser.");
      return;
    }

    setGpsStatus("Waiting for GPS permission...");

    watchRef.current = navigator.geolocation.watchPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        setGpsStatus(
          `GPS detected: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
        );

        const now = Date.now();

        if (now - lastSentRef.current < 10000) return;

        lastSentRef.current = now;

        let successfulUpdates = 0;
        let failedUpdates = 0;

        if (available) {
          try {
            await api.responderUpdateCurrentLocation(
              latitude,
              longitude
            );

            successfulUpdates++;
          } catch (err) {
            failedUpdates++;
            console.error("Responder GPS registration failed:", err);
          }
        }

        for (const emergencyId of activeIds) {
          try {
            await api.responderUpdateLocation(
              emergencyId,
              latitude,
              longitude
            );

            successfulUpdates++;
          } catch (err) {
            failedUpdates++;
            console.error("Live tracking GPS update failed:", err);
          }
        }

        if (successfulUpdates > 0 && failedUpdates === 0) {
          setGpsStatus(
            `GPS location successfully shared: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
          );
        } else if (successfulUpdates > 0) {
          setGpsStatus("GPS shared partially. Some updates failed.");
        } else {
          setGpsStatus(
            "GPS update failed. Check your connection and try again."
          );
        }
      },
      (err) => {
        if (err.code === 1) {
          setGpsStatus(
            "Location permission denied. Allow location access in Chrome."
          );
        } else if (err.code === 2) {
          setGpsStatus(
            "Location unavailable. Check your device location settings."
          );
        } else if (err.code === 3) {
          setGpsStatus("GPS request timed out. Trying again...");
        } else {
          setGpsStatus(`GPS error: ${err.message}`);
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 20000,
      }
    );

    return () => {
      if (watchRef.current !== null) {
        navigator.geolocation.clearWatch(watchRef.current);
        watchRef.current = null;
      }
    };
  }, [available, acceptedAssignmentIds]);

  const pending = assignments.filter(
    (item) => item.assignment_status === "ASSIGNED"
  );

  const completed = assignments.filter(
    (item) =>
      ["RESOLVED", "CANCELLED"].includes(item.status)
  );

  const otherAssignments = assignments.filter(
    (item) =>
      item.assignment_status !== "ASSIGNED" &&
      !(
        item.assignment_status === "ACCEPTED" &&
        !["RESOLVED", "CANCELLED"].includes(item.status)
      ) &&
      !["RESOLVED", "CANCELLED"].includes(item.status)
  );

  return (
    <div className="astra-dashboard responder-astra-dashboard">

      <div className="astra-dashboard-orb astra-dashboard-orb-one" />
      <div className="astra-dashboard-orb astra-dashboard-orb-two" />

      {/* Welcome banner */}
      <section className="astra-dashboard-welcome">

        <div className="astra-welcome-content">

          <div className="astra-dashboard-brand">
            <ShieldCheck size={17} />
            ASTRAAID RESPONSE NETWORK
          </div>

          <h1>
            Welcome, {responder?.full_name || "Responder"}
          </h1>

          <p>
            Manage your emergency assignments, monitor live locations
            and coordinate emergency responses.
          </p>

          <div className="astra-welcome-status">
            <span className="astra-status-dot" />
            {available
              ? "You are active and available for emergencies"
              : "You are currently unavailable"}
          </div>

        </div>

        <div className="responder-hero-icon">
          <ShieldCheck size={66} />
        </div>

      </section>

      {/* Availability */}
      <section className="responder-availability-card">

        <div className="responder-availability-info">
          <div className="responder-card-icon">
            <Activity size={23} />
          </div>

          <div>
            <h2>Responder Availability</h2>
            <p>
              Control whether administrators can assign new emergencies.
            </p>
          </div>
        </div>

        <div className="responder-availability-controls">

          <span className={available
            ? "responder-status-pill online"
            : "responder-status-pill offline"
          }>
            <span />
            {available ? "Available" : "Unavailable"}
          </span>

          <button
            className={`responder-theme-button ${
              available ? "secondary" : "primary"
            }`}
            onClick={changeAvailability}
          >
            {available ? "Go Offline" : "Go Available"}
          </button>

        </div>

      </section>

      {/* Alerts */}
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}

      {/* GPS */}
      <section className="astra-dashboard-widget responder-gps-card">

        <div className="astra-widget-heading">
          <MapPin />

          <div>
            <h2>GPS Location Sharing</h2>
            <p>Live responder location and tracking status.</p>
          </div>
        </div>

        <div className="responder-gps-status">
          <span className="responder-gps-indicator" />
          <strong>{gpsStatus}</strong>
        </div>

        <p className="responder-description">
          {available
            ? "Your location is shared with Smart Dispatch while you are available."
            : acceptedAssignments.length > 0
              ? "Your location is shared for your accepted emergency assignments."
              : "Set yourself Available to share your location with Smart Dispatch."}
        </p>

      </section>

      {/* Statistics */}
      <section className="responder-stats-grid">

        <div className="responder-stat-card">
          <div className="responder-stat-icon red">
            <Clock size={23} />
          </div>
          <span>Pending Assignments</span>
          <strong>{pending.length}</strong>
        </div>

        <div className="responder-stat-card">
          <div className="responder-stat-icon blue">
            <Activity size={23} />
          </div>
          <span>Active Responses</span>
          <strong>{acceptedAssignments.length}</strong>
        </div>

        <div className="responder-stat-card">
          <div className="responder-stat-icon green">
            <CheckCircle2 size={23} />
          </div>
          <span>Completed / Cancelled</span>
          <strong>{completed.length}</strong>
        </div>

      </section>

      {/* New assignments */}
      <section className="astra-dashboard-widget responder-section">

        <div className="responder-section-heading">

          <div className="responder-heading-title">
            <div className="responder-card-icon">
              <Siren size={22} />
            </div>

            <div>
              <h2>New Assignments</h2>
              <p>
                Review emergency requests assigned to you by the admin.
              </p>
            </div>
          </div>

          <div className="responder-heading-actions">

            <span className="responder-count-badge">
              {pending.length} pending
            </span>

            <button
              className="responder-refresh-button"
              onClick={() => loadAssignments()}
              disabled={refreshing}
              title="Refresh assignments"
            >
              <RefreshCw
                size={18}
                className={refreshing ? "spin" : ""}
              />
            </button>

          </div>

        </div>

        {loading ? (
          <div className="responder-empty-state">
            <RefreshCw className="spin" size={25} />
            <p>Loading assignments...</p>
          </div>
        ) : pending.length === 0 ? (
          <div className="responder-empty-state">
            <CheckCircle2 size={35} />
            <h3>No pending assignments</h3>
            <p>
              New assignments will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="responder-assignment-list">
            {pending.map((item) => (
              <AssignmentCard
                key={item.id}
                item={item}
                busy={busyId === item.id}
                onDecision={decideAssignment}
              />
            ))}
          </div>
        )}

      </section>

      {/* Active responses */}
      {acceptedAssignments.length > 0 && (
        <section className="astra-dashboard-widget responder-section">

          <div className="responder-section-heading">
            <div className="responder-heading-title">
              <div className="responder-card-icon green">
                <Radio size={22} />
              </div>

              <div>
                <h2>Active Emergency Responses</h2>
                <p>
                  Emergencies you have accepted and are currently handling.
                </p>
              </div>
            </div>
          </div>

          <div className="responder-assignment-list">
            {acceptedAssignments.map((item) => (
              <AssignmentCard
                key={item.id}
                item={item}
                accepted
              />
            ))}
          </div>

        </section>
      )}

      {/* Other assignments */}
      {otherAssignments.length > 0 && (
        <section className="astra-dashboard-widget responder-section">

          <div className="responder-section-heading">
            <div className="responder-heading-title">
              <div className="responder-card-icon">
                <UserRound size={22} />
              </div>

              <div>
                <h2>Other Assignments</h2>
                <p>Additional emergency assignment information.</p>
              </div>
            </div>
          </div>

          <div className="responder-assignment-list">
            {otherAssignments.map((item) => (
              <AssignmentCard
                key={item.id}
                item={item}
              />
            ))}
          </div>

        </section>
      )}

    </div>
  );
}

function AssignmentCard({
  item,
  busy,
  onDecision,
  accepted = false,
}) {
  const hasLocation =
    typeof item.latitude === "number" &&
    typeof item.longitude === "number";

  return (
    <article className="responder-assignment-card">

      <div className="responder-assignment-top">

        <div>
          <span className="responder-emergency-category">
            {categoryName(item.category)} EMERGENCY
          </span>

          <h3>{item.full_name || "Emergency User"}</h3>

          <p className="responder-date">
            <Clock size={14} />
            {formatDate(item.created_at)}
          </p>
        </div>

        <span className={`responder-assignment-status ${
          accepted ? "accepted" : ""
        }`}>
          {item.assignment_status || item.status || "ASSIGNED"}
        </span>

      </div>

      <div className="responder-details-grid">

        <div className="responder-detail-item">
          <span>Phone</span>
          <strong>{item.phone || "Not provided"}</strong>
        </div>

        <div className="responder-detail-item">
          <span>Blood Group</span>
          <strong>{item.blood_group || "Not provided"}</strong>
        </div>

        <div className="responder-detail-item">
          <span>Address</span>
          <strong>
            {item.location_address || item.address || "Not available"}
          </strong>
        </div>

        <div className="responder-detail-item">
          <span>Description</span>
          <strong>
            {item.description || "No additional description"}
          </strong>
        </div>

      </div>

      {hasLocation ? (
        <div className="responder-map-container">

          <MapView
            latitude={item.latitude}
            longitude={item.longitude}
            category={item.category}
            height={230}
          />

          <a
            className="responder-theme-button secondary small"
            href={`https://www.google.com/maps?q=${item.latitude},${item.longitude}`}
            target="_blank"
            rel="noreferrer"
          >
            <MapPin size={15} />
            Open in Maps
          </a>

        </div>
      ) : (
        <div className="responder-location-warning">
          <AlertTriangle size={17} />
          GPS coordinates were not shared with this emergency.
        </div>
      )}

      {item.phone && (
        <a
          className="responder-theme-button secondary small"
          href={`tel:${item.phone}`}
        >
          <Phone size={15} />
          Call Emergency User
        </a>
      )}

      {accepted && (
        <div className="responder-accepted-notice">
          <CheckCircle2 size={18} />
          You accepted this assignment. Live GPS sharing is enabled
          while this emergency remains active.
        </div>
      )}

      {item.assignment_status === "ASSIGNED" && onDecision && (
        <div className="responder-actions">

          <button
            className="responder-theme-button primary"
            disabled={busy}
            onClick={() => onDecision(item.id, "ACCEPT")}
          >
            <CheckCircle2 size={17} />
            {busy ? "Please wait..." : "Accept Assignment"}
          </button>

          <button
            className="responder-theme-button secondary"
            disabled={busy}
            onClick={() => onDecision(item.id, "REJECT")}
          >
            <XCircle size={17} />
            Reject
          </button>

        </div>
      )}

    </article>
  );
}