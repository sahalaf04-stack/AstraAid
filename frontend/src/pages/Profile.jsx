import { useState } from "react";
import {
  Loader2,
  ShieldCheck,
  UserRound,
  Phone,
  MapPin,
  Droplet,
  Mail,
  CalendarDays,
  Camera,
} from "lucide-react";

import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "../components/Avatar.jsx";
import { BLOOD_GROUPS, formatDate } from "../constants.js";
import { useTranslation } from "react-i18next";

const PHONE_RE = /^\+?[0-9]{10,15}$/;
const cleanPhone = (v) => v.replace(/[\s\-()]/g, "");

export default function Profile() {
  const { user, setUser } = useAuth();
  const { t } = useTranslation();

  const [f, setF] = useState({
    full_name: user?.full_name || "",
    phone: user?.phone || "",
    address: user?.address || "",
    emergency_contact: user?.emergency_contact || "",
    blood_group: user?.blood_group || "",
  });

  const [msg, setMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);

  if (!user) {
    return <div className="page-loading">{t("loading")}</div>;
  }

  const set = (k) => (e) =>
    setF((prev) => ({ ...prev, [k]: e.target.value }));

  // CHANGE PROFILE PHOTO
  const changePhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMsg({
        type: "error",
        text: "Please select a JPG, PNG or WEBP image.",
      });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMsg({
        type: "error",
        text: "Photo must be smaller than 2 MB.",
      });
      return;
    }

    setPhotoBusy(true);
    setMsg({ type: "", text: "" });

    try {
      const updated = await api.updateProfilePhoto(file);

      setUser(updated);

      setMsg({
        type: "ok",
        text: "Profile picture updated successfully!",
      });
    } catch (err) {
      setMsg({
        type: "error",
        text: err.message,
      });
    } finally {
      setPhotoBusy(false);
    }
  };

  // UPDATE PROFILE DETAILS
  const save = async (e) => {
    e.preventDefault();

    if (f.full_name.trim().length < 2) {
      return setMsg({
        type: "error",
        text: t("fullNameError"),
      });
    }

    if (
      !PHONE_RE.test(cleanPhone(f.phone)) ||
      !PHONE_RE.test(cleanPhone(f.emergency_contact))
    ) {
      return setMsg({
        type: "error",
        text: t("profilePhoneError"),
      });
    }

    if (f.address.trim().length < 5) {
      return setMsg({
        type: "error",
        text: t("addressError"),
      });
    }

    setBusy(true);
    setMsg({ type: "", text: "" });

    try {
      const updated = await api.updateProfile({
        full_name: f.full_name.trim(),
        phone: cleanPhone(f.phone),
        address: f.address.trim(),
        emergency_contact: cleanPhone(f.emergency_contact),
        blood_group: f.blood_group,
      });

      setUser(updated);

      setMsg({
        type: "ok",
        text: t("profileUpdated"),
      });
    } catch (err) {
      setMsg({
        type: "error",
        text: err.message,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="astra-subpage astra-profile-page">

      <div className="astra-subpage-orb astra-subpage-orb-one" />
      <div className="astra-subpage-orb astra-subpage-orb-two" />

      <section className="astra-subpage-hero">
        <div>
          <span className="astra-subpage-label">
            <ShieldCheck size={16} />
            {t("safetySystem")}
          </span>

          <h1>{t("yourProfile")}</h1>

          <p>{t("profileDescription")}</p>
        </div>

        <div className="astra-subpage-hero-icon">
          <UserRound size={42} />
        </div>
      </section>

      <div className="astra-profile-grid">

        {/* PROFILE SUMMARY */}

        <section className="astra-profile-card astra-profile-summary">

          <div className="astra-profile-avatar">
            <Avatar
              src={user.profile_photo}
              name={user.full_name}
              size={140}
            />

            {/* CHANGE PHOTO BUTTON */}

            <label
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                marginTop: "14px",
                padding: "10px 16px",
                borderRadius: "10px",
                cursor: photoBusy ? "wait" : "pointer",
                background: "#b91c1c",
                color: "white",
                fontWeight: 600,
                opacity: photoBusy ? 0.6 : 1,
              }}
            >
              {photoBusy ? (
                <Loader2 size={17} className="spin" />
              ) : (
                <Camera size={17} />
              )}

              {photoBusy ? "Uploading..." : "Change Photo"}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={changePhoto}
                disabled={photoBusy}
                hidden
              />
            </label>
          </div>

          <h2>{user.full_name}</h2>

          <p className="astra-profile-email">
            <Mail size={15} />
            {user.email}
          </p>

          <div className="astra-profile-divider" />

          <div className="astra-profile-member">
            <CalendarDays size={18} />

            <div>
              <span>{t("memberSince")}</span>
              <strong>{formatDate(user.created_at)}</strong>
            </div>
          </div>

          <div className="astra-profile-photo-note">
            <ShieldCheck size={16} />
            {t("registeredPhotoInfo")}
          </div>

        </section>

        {/* EDIT PROFILE FORM */}

        <form
          className="astra-profile-card astra-profile-form"
          onSubmit={save}
        >

          <div className="astra-profile-heading">
            <div className="astra-profile-heading-icon">
              <UserRound size={22} />
            </div>

            <div>
              <h2>{t("editDetails")}</h2>
              <p>{t("profileUpdateHint")}</p>
            </div>
          </div>

          <div className="astra-profile-fields">

            <label className="astra-profile-field">
              <span>{t("fullName")}</span>

              <input
                value={f.full_name}
                onChange={set("full_name")}
              />
            </label>

            <label className="astra-profile-field">
              <span>{t("emailCannotChange")}</span>

              <input
                value={user.email}
                disabled
              />
            </label>

            <label className="astra-profile-field">
              <span>
                <Phone size={14} />
                {t("phoneNumber")}
              </span>

              <input
                value={f.phone}
                onChange={set("phone")}
                type="tel"
              />
            </label>

            <label className="astra-profile-field">
              <span>
                <Phone size={14} />
                {t("emergencyContact")}
              </span>

              <input
                value={f.emergency_contact}
                onChange={set("emergency_contact")}
                type="tel"
              />
            </label>

            <label className="astra-profile-field astra-profile-full">
              <span>
                <MapPin size={14} />
                {t("residentialAddress")}
              </span>

              <input
                value={f.address}
                onChange={set("address")}
              />
            </label>

            <label className="astra-profile-field">
              <span>
                <Droplet size={14} />
                {t("bloodGroup")}
              </span>

              <select
                value={f.blood_group}
                onChange={set("blood_group")}
              >
                <option value="">{t("notProvided")}</option>

                {BLOOD_GROUPS.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </label>

          </div>

          {msg.text && (
            <div className={`alert alert-${msg.type}`}>
              {msg.text}
            </div>
          )}

          <button
            className="astra-profile-save"
            disabled={busy}
          >
            {busy ? (
              <Loader2 size={18} className="spin" />
            ) : (
              <ShieldCheck size={18} />
            )}

            {t("saveChanges")}
          </button>

        </form>
      </div>
    </div>
  );
}