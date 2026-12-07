import { useEffect, useRef, useState } from "react";

import {
  CheckCircle2,
  Loader2,
  MapPin,
  MapPinOff,
  MessageSquareText,
  Phone,
  RefreshCw,
  WifiOff,
  X,
  Mic,
  AlertTriangle,
} from "lucide-react";

import { api } from "../services/api.js";

import {
  buildSmsLink,
  newClientId,
  queueSos,
} from "../services/offlineStore.js";

import useGeolocation from "../hooks/useGeolocation.js";
import { useAuth } from "../context/AuthContext.jsx";
import { EMERGENCY_NUMBER } from "../constants.js";

export default function SosModal({
  category,
  onClose,
  onSubmitted,
  autoSubmit = false,
  voiceRecording = null,
}) {
  const { user } = useAuth();
  const geo = useGeolocation();

  const [description, setDescription] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const [uploadingVoice, setUploadingVoice] = useState(false);
  const [voiceUploadError, setVoiceUploadError] = useState(false);

  const C = category;

  const submitting = useRef(false);
  const submitRef = useRef(null);

  // Start GPS detection when the modal opens.
  useEffect(() => {
    geo.locate();

    // eslint-disable-next-line
  }, []);

  // Close modal using Escape key.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !sending) {
        onClose();
      }
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, sending]);

  // Submit emergency SOS.
  const submit = async () => {
    if (submitting.current) return;

    submitting.current = true;
    setSending(true);
    setError("");
    setVoiceUploadError(false);

    const clientId = newClientId();
    const savedAt = new Date().toISOString();

    const payload = {
      description: description.trim() || null,
    };

    try {
      // Get GPS coordinates before submitting.
      let location = geo.coords;

      if (!location || geo.status === "locating") {
        location = await geo.locate();
      }

      // Include coordinates whenever GPS is available.
      if (location) {
        payload.latitude = location.latitude;
        payload.longitude = location.longitude;
      }

      // Save SOS locally when offline.
      const saveOnDevice = () => {
        queueSos({
          userId: user.id,
          clientId,
          slug: C.slug,
          category: C.key,
          payload,
          savedAt,
        });

        setDone({
          queued: true,
          latitude: payload.latitude,
          longitude: payload.longitude,
        });

        if (voiceRecording) {
          setVoiceUploadError(true);
        }
      };

      if (!navigator.onLine) {
        saveOnDevice();
        return;
      }

      // First create the emergency alert.
      const res = await api.sendSos(C.slug, {
        ...payload,
        client_id: clientId,
        client_time: savedAt,
      });

      // SOS successfully created.
      setDone({
        queued: false,
        emergency: res.emergency,
      });

      // Notify the dashboard that the SOS was submitted.
      if (onSubmitted) {
        onSubmitted(res.emergency);
      }

      // Upload actual voice recording after SOS creation.
      if (voiceRecording && res.emergency?.id) {
        try {
          setUploadingVoice(true);

          await api.uploadVoiceRecording(
            res.emergency.id,
            voiceRecording
          );

          setUploadingVoice(false);
        } catch (uploadError) {
          console.error(
            "Voice recording upload failed:",
            uploadError
          );

          setUploadingVoice(false);
          setVoiceUploadError(true);
        }
      } else if (voiceRecording && !res.emergency?.id) {
        setVoiceUploadError(true);
      }
    } catch (e) {
      // Queue the SOS if the server is unavailable.
      if (e.network || (e.status && e.status >= 500)) {
        queueSos({
          userId: user.id,
          clientId,
          slug: C.slug,
          category: C.key,
          payload,
          savedAt,
        });

        setDone({
          queued: true,
          latitude: payload.latitude,
          longitude: payload.longitude,
        });

        if (voiceRecording) {
          setVoiceUploadError(true);
        }
      } else {
        setError(
          e.message || "Could not send the emergency alert."
        );
      }
    } finally {
      setSending(false);
      submitting.current = false;
    }
  };

  // Keep the latest submit function available to the countdown.
  submitRef.current = submit;

  // Automatic 5-second countdown for voice-triggered SOS.
  useEffect(() => {
    if (!autoSubmit) return;

    let remaining = 5;

    setCountdown(remaining);

    const timer = setInterval(() => {
      remaining -= 1;

      setCountdown(remaining);

      if (remaining <= 0) {
        clearInterval(timer);
        setCountdown(null);

        if (submitRef.current) {
          submitRef.current();
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [autoSubmit]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) =>
        e.target === e.currentTarget &&
        !sending &&
        onClose()
      }
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Confirm ${C.label}`}
      >
        <button
          className="icon-btn modal-close"
          onClick={onClose}
          disabled={sending}
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {/* OFFLINE SOS CONFIRMATION */}
        {done?.queued ? (
          <div className="modal-body center">
            <WifiOff size={46} color="#B45309" />

            <h2>Saved on this device. Not sent yet.</h2>

            <p>
              There is no connection to the server right now.
              Your {C.short} alert will be sent to administrators
              automatically as soon as you are back online.
            </p>

            {voiceRecording && (
              <div className="alert alert-warn">
                <Mic size={17} />
                {" "}Your voice recording has not been uploaded.
                It requires an internet connection.
              </div>
            )}

            <p className="notice">
              Nobody has been alerted yet. If you need help now,
              call <strong>{EMERGENCY_NUMBER}</strong> or text
              your emergency contact.
            </p>

            <div
              className="modal-actions"
              style={{ justifyContent: "center" }}
            >
              <a
                className="btn btn-primary"
                href={`tel:${EMERGENCY_NUMBER}`}
              >
                <Phone size={18} />
                Call {EMERGENCY_NUMBER}
              </a>

              {user?.emergency_contact && (
                <a
                  className="btn btn-ghost"
                  href={buildSmsLink(
                    user.emergency_contact,
                    {
                      name: user.full_name,
                      categoryLabel: C.short,
                      latitude: done.latitude,
                      longitude: done.longitude,
                    }
                  )}
                >
                  <MessageSquareText size={18} />
                  SMS my emergency contact
                </a>
              )}
            </div>

            <button
              className="btn btn-ghost btn-sm"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        ) : done ? (
          /* SUCCESS CONFIRMATION */
          <div className="modal-body center">
            <CheckCircle2 size={48} color="#059669" />

            <h2>{C.short} alert recorded</h2>

            <p>
              Administrators can now see your alert, your photo
              and{" "}
              {done.emergency.latitude != null
                ? "your location"
                : "your details"}
              . Track its status in your emergency history.
            </p>

            {/* Voice recording upload status */}
            {uploadingVoice && (
              <div className="alert alert-warn">
                <Loader2 size={17} className="spin" />
                {" "}Uploading your voice recording...
              </div>
            )}

            {voiceRecording && !uploadingVoice && !voiceUploadError && (
              <div className="alert alert-success">
                <CheckCircle2 size={17} />
                {" "}Voice recording uploaded successfully.
              </div>
            )}

            {voiceUploadError && (
              <div className="alert alert-warn">
                <AlertTriangle size={17} />
                {" "}Your SOS was sent successfully, but the voice
                recording could not be uploaded.
              </div>
            )}

            <p className="notice">
              AstraAid is an academic prototype. This alert is
              stored in the platform only and does not contact
              police, ambulance or fire services. In a real
              emergency, call <strong>{EMERGENCY_NUMBER}</strong>.
            </p>

            <button
              className="btn btn-primary"
              onClick={onClose}
            >
              Done
            </button>
          </div>
        ) : (
          /* SOS FORM */
          <div className="modal-body">
            <div
              className="modal-icon"
              style={{
                background: C.soft,
                color: C.color,
              }}
            >
              <C.Icon size={30} />
            </div>

            <h2>Send {C.label}?</h2>

            <p className="muted">{C.description}</p>

            {autoSubmit && countdown !== null && (
              <div className="alert alert-warn">
                <strong>Voice SOS detected!</strong>
                <br />
                Your alert will be sent in {countdown} seconds.
                <br />
                Press Cancel if this was accidental.
              </div>
            )}

            {voiceRecording && (
              <div className="alert alert-success">
                <Mic size={17} />
                {" "}Voice recording captured. It will be attached
                to your emergency alert.
              </div>
            )}

            {!navigator.onLine && (
              <div className="alert alert-warn">
                You are offline. The alert will be saved on
                this device and sent when the connection returns.
              </div>
            )}

            <label className="field">
              <span>What is happening? (optional)</span>

              <textarea
                rows={3}
                maxLength={500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description, number of people involved, landmarks nearby..."
              />
            </label>

            {/* GPS STATUS */}
            <div className={`geo geo-${geo.status}`}>
              {geo.status === "locating" && (
                <>
                  <Loader2 size={18} className="spin" />
                  Getting your GPS location...
                </>
              )}

              {geo.status === "ready" && geo.coords && (
                <>
                  <MapPin size={18} />
                  Location captured (
                  {geo.coords.latitude.toFixed(5)},{" "}
                  {geo.coords.longitude.toFixed(5)})
                </>
              )}

              {geo.status === "unavailable" && (
                <>
                  <MapPinOff size={18} />

                  <span>
                    {geo.message} The alert can still be sent
                    without coordinates.
                  </span>

                  <button
                    className="link-btn"
                    onClick={geo.locate}
                    disabled={sending}
                  >
                    <RefreshCw size={14} />
                    Try again
                  </button>
                </>
              )}
            </div>

            {sending && (
              <div className="alert alert-warn">
                Sending your emergency alert. Please wait...
                {geo.status === "locating" &&
                  " Getting your GPS location first."}
              </div>
            )}

            {error && (
              <div className="alert alert-error">
                {error}
              </div>
            )}

            {/* ACTION BUTTONS */}
            <div className="modal-actions">
              <button
                className="btn btn-ghost"
                onClick={onClose}
                disabled={sending}
              >
                Cancel
              </button>

              {!autoSubmit && (
                <button
                  className="btn"
                  style={{
                    background: C.color,
                    color: "#fff",
                  }}
                  onClick={submit}
                  disabled={sending}
                >
                  {sending ? (
                    <Loader2 size={18} className="spin" />
                  ) : (
                    <C.Icon size={18} />
                  )}

                  Send {C.short} alert
                </button>
              )}

              {autoSubmit && countdown === null && sending && (
                <button className="btn" disabled>
                  <Loader2 size={18} className="spin" />
                  Sending...
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}