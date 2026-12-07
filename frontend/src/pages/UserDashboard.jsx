import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Droplet,
  Home,
  Mail,
  Phone,
  PhoneCall,
  ShieldCheck,
  Activity,
  Clock,
  ArrowRight,
  MapPin,
  Siren,
  HeartPulse,
  Radio,
  UserRound,
  History,
} from "lucide-react";

import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import usePolling from "../hooks/usePolling.js";
import Avatar from "../components/Avatar.jsx";
import SosModal from "../components/SosModal.jsx";
import NearbyServices from "../components/NearbyServices.jsx";
import PendingList from "../components/PendingList.jsx";
import EmergencyNumbers from "../components/EmergencyNumbers.jsx";
import { cache } from "../services/offlineStore.js";
import { CategoryBadge, StatusBadge } from "../components/Badges.jsx";
import {
  CATEGORY_LIST,
  EMERGENCY_NUMBER,
  formatDate,
} from "../constants.js";
import VoiceSOS from "../components/VoiceSOS.jsx";

export default function UserDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const [voiceAutoSubmit, setVoiceAutoSubmit] = useState(false);
  const [selected, setSelected] = useState(null);
  const [voiceRecording, setVoiceRecording] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [stale, setStale] = useState(false);

  const uid = user?.id;

  const categoryKeys = {
    medical: "medicalSOS",
    fire: "fireSOS",
    accident: "accidentSOS",
    police: "policeSOS",
  };

  const descriptionKeys = {
    medical: "medicalDescription",
    fire: "fireDescription",
    accident: "accidentDescription",
    police: "policeDescription",
  };

  const load = useCallback(() => {
    api.myEmergencies()
      .then((d) => {
        setHistory(d);
        setError("");
        setStale(false);

        if (uid) cache.set(`history_${uid}`, d);
      })
      .catch((e) => {
        const saved =
          e.network && uid ? cache.get(`history_${uid}`) : null;

        if (saved) {
          setHistory(saved);
          setStale(true);
          setError("");
        } else if (!e.network) {
          setError(e.message);
        }
      });
  }, [uid]);

  usePolling(load, 10000);

  useEffect(() => {
    window.addEventListener("erescue:synced", load);

    return () => {
      window.removeEventListener("erescue:synced", load);
    };
  }, [load]);

  if (!user) {
    return <div className="page-loading">{t("loading")}</div>;
  }

  const handleVoiceDetected = (category, audioBlob) => {
    setVoiceRecording(audioBlob || null);
    setVoiceAutoSubmit(true);
    setSelected(category);
  };

  const handleClose = () => {
    setSelected(null);
    setVoiceAutoSubmit(false);
    setVoiceRecording(null);
  };

  const handleManualSOS = (category) => {
    setVoiceRecording(null);
    setVoiceAutoSubmit(false);
    setSelected(category);
  };

  return (
    <div className="astra-dashboard">

      {/* Decorative background */}
      <div className="astra-dashboard-orb astra-dashboard-orb-one" />
      <div className="astra-dashboard-orb astra-dashboard-orb-two" />

      {/* Welcome section */}
      <section className="astra-dashboard-welcome">

        <div className="astra-welcome-content">

          <div className="astra-dashboard-brand">
            <ShieldCheck size={17} />
            ASTRAAID SAFETY SYSTEM
          </div>

          <h1>
            {t("welcomeUser", { name: user.full_name })}
          </h1>

          <p>
            {t("dashboardWelcomeDescription")}
          </p>

          <div className="astra-welcome-status">
            <span className="astra-status-dot" />
            Your safety dashboard is active
          </div>

        </div>

        <div className="astra-welcome-avatar">
          <Avatar
            src={user.profile_photo}
            name={user.full_name}
            size={85}
          />

          <div className="astra-avatar-shield">
            <ShieldCheck size={20} />
          </div>
        </div>

      </section>

      {/* Emergency number notice */}
      <div className="astra-emergency-notice">

        <div className="astra-notice-icon">
          <PhoneCall size={21} />
        </div>

        <div>
          <strong>{t("emergencyAssistance")}</strong>
          <p>
            {t("prototypeNotice")}{" "}
            <strong>{EMERGENCY_NUMBER}</strong>.
          </p>
        </div>

        <a href={`tel:${EMERGENCY_NUMBER}`}>
          <Phone size={18} />
        </a>

      </div>

      {/* SOS section */}
      <section className="astra-dashboard-section">

        <div className="astra-section-heading">

          <div>
            <span className="astra-section-eyebrow">
              {t("emergencyResponse")}
            </span>

            <h2>
              <Siren size={25} />
              {t("emergencySOS")}
            </h2>

            <p>{t("sosCategoryPrompt")}</p>
          </div>

          <div className="astra-live-indicator">
            <span />
            {t("readyStatus")}
          </div>

        </div>

        <div className="astra-sos-grid">

          {CATEGORY_LIST.map((c) => (
            <button
              key={c.key}
              className={`astra-sos-card astra-sos-${c.slug}`}
              style={{
                "--sos-color": c.color,
                "--sos-soft": c.soft,
              }}
              onClick={() => handleManualSOS(c)}
            >

              <div className="astra-sos-card-top">
                <div className="astra-sos-icon">
                  <c.Icon size={32} />
                </div>

                <ArrowRight size={19} className="astra-sos-arrow" />
              </div>

              <strong>
                {t(categoryKeys[c.slug], c.label)}
              </strong>

              <span>
                {t(descriptionKeys[c.slug], c.description)}
              </span>

              <div className="astra-sos-card-bottom">
                <span>{t("activateSOS")}</span>
                <span className="astra-sos-pulse" />
              </div>

            </button>
          ))}

        </div>

      </section>

      {/* Voice SOS */}
      <section className="astra-voice-section">

        <div className="astra-voice-heading">
          <div className="astra-voice-icon">
            <Radio size={24} />
          </div>

          <div>
            <span>{t("handsFreeEmergency")}</span>
            <h2>{t("voiceSOS")}</h2>
            <p>{t("voiceSOSDescription")}</p>
          </div>
        </div>

        <div className="astra-voice-component">
          <VoiceSOS onDetected={handleVoiceDetected} />
        </div>

      </section>

      {/* Pending requests */}
      <section className="astra-dashboard-widget">
        <PendingList />
      </section>


      {/* Nearby services */}
      <section className="astra-dashboard-widget">
        <div className="astra-widget-heading">
          <MapPin size={21} />
          <div>
            <h2>{t("nearbyEmergencyServices")}</h2>
            <p>{t("nearbyServicesSubtitle")}</p>
          </div>
        </div>

        <NearbyServices />
      </section>

      {/* User information and emergency history */}
      <div className="astra-dashboard-bottom">

        {/* Personal details */}
        <section className="astra-info-card">

          <div className="astra-card-heading">

            <div className="astra-card-heading-icon">
              <UserRound size={22} />
            </div>

            <div>
              <h2>{t("yourDetails")}</h2>
              <p>{t("registeredInformation")}</p>
            </div>

          </div>

          <ul className="astra-user-info-list">

            <li>
              <span><Mail size={17} /></span>
              <div>
                <small>{t("emailAddress")}</small>
                <strong>{user.email}</strong>
              </div>
            </li>

            <li>
              <span><Phone size={17} /></span>
              <div>
                <small>{t("phoneNumber")}</small>
                <strong>{user.phone}</strong>
              </div>
            </li>

            <li>
              <span><Home size={17} /></span>
              <div>
                <small>{t("residentialAddress")}</small>
                <strong>{user.address}</strong>
              </div>
            </li>

            <li>
              <span><PhoneCall size={17} /></span>
              <div>
                <small>{t("emergencyContact")}</small>
                <strong>{user.emergency_contact}</strong>
              </div>
            </li>

            <li>
              <span><Droplet size={17} /></span>
              <div>
                <small>{t("bloodGroup")}</small>
                <strong>
                  {user.blood_group || t("notProvided")}
                </strong>
              </div>
            </li>

          </ul>

          <Link to="/profile" className="astra-profile-button">
            {t("editProfile")}
            <ArrowRight size={17} />
          </Link>

        </section>

        {/* Emergency history */}
        <section className="astra-info-card">

          <div className="astra-card-heading">

            <div className="astra-card-heading-icon">
              <History size={22} />
            </div>

            <div>
              <h2>{t("recentEmergencies")}</h2>
              <p>Your recent emergency activity</p>
            </div>

          </div>

          {error && (
            <div className="alert alert-error">{error}</div>
          )}

          {stale && (
            <p className="astra-offline-notice">
              {t("offlineHistoryNotice")}
            </p>
          )}

          {history.length === 0 && !error && (
            <div className="astra-empty-history">
              <div>
                <Clock size={27} />
              </div>
              <strong>{t("noEmergenciesYet")}</strong>
              <p>Your emergency activity will appear here.</p>
            </div>
          )}

          <ul className="astra-history-list">

            {history.slice(0, 4).map((h) => (
              <li key={h.id}>

                <div className="astra-history-details">
                  <CategoryBadge category={h.category} />
                  <small>{formatDate(h.created_at)}</small>
                </div>

                <StatusBadge status={h.status} />

              </li>
            ))}

          </ul>

          <Link to="/history" className="astra-profile-button">
            {t("viewAll")}
            <ArrowRight size={17} />
          </Link>

        </section>

      </div>

      {/* SOS modal */}
      {selected && (
        <SosModal
          category={selected}
          autoSubmit={voiceAutoSubmit}
          voiceRecording={voiceRecording}
          onClose={handleClose}
          onSubmitted={load}
        />
      )}

    </div>
  );
}