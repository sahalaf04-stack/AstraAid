import { useEffect, useRef, useState } from "react";

import {
  Link,
  Navigate,
  useNavigate
} from "react-router-dom";

import {
  Camera,
  Loader2,
  ShieldCheck,
  HeartPulse,
  MapPin,
  UserPlus,
  Activity,
  ArrowRight,
  LockKeyhole
} from "lucide-react";

import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { BLOOD_GROUPS } from "../constants.js";
import { useTranslation } from "react-i18next";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9]{10}$/;

const cleanPhone = (v) =>
  v.replace(/[\s\-()]/g, "");

const MAX_MB = 2;

export default function Register() {
  const { hasUser } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const captchaRef = useRef(null);

  const [f, setF] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
    address: "",
    emergency_contact: "",
    blood_group: ""
  });

  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  // Cloudflare Turnstile
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaError, setCaptchaError] = useState("");

  // --------------------------------------------------
  // CLOUDFLARE TURNSTILE
  // --------------------------------------------------

  useEffect(() => {
    const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

    if (!siteKey) {
      setCaptchaError(t("captchaConfigMissing"));
      return;
    }

    let widgetId;
    let cancelled = false;

    const renderCaptcha = () => {
      if (
        cancelled ||
        !window.turnstile ||
        !captchaRef.current
      ) {
        return;
      }

      if (captchaRef.current.dataset.rendered === "true") {
        return;
      }

      captchaRef.current.dataset.rendered = "true";

      widgetId = window.turnstile.render(
        captchaRef.current,
        {
          sitekey: siteKey,

          theme: "light",

          callback: (token) => {
            setCaptchaToken(token);
            setCaptchaError("");
          },

          "expired-callback": () => {
            setCaptchaToken("");
            setCaptchaError(
              t("captchaExpired")
            );
          },

          "error-callback": () => {
            setCaptchaToken("");
            setCaptchaError(
              t("captchaLoadError")
            );
          }
        }
      );
    };

    if (window.turnstile) {
      renderCaptcha();
    } else {
      let script = document.querySelector(
        'script[src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"]'
      );

      if (!script) {
        script = document.createElement("script");

        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

        script.async = true;
        script.defer = true;

        document.head.appendChild(script);
      }

      script.addEventListener("load", renderCaptcha);
    }

    return () => {
      cancelled = true;

      if (widgetId !== undefined && window.turnstile) {
        window.turnstile.remove(widgetId);
      }
    };
  }, []);

  // --------------------------------------------------
  // PHOTO PREVIEW CLEANUP
  // --------------------------------------------------

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  if (hasUser) {
    return <Navigate to="/dashboard" replace />;
  }

  // --------------------------------------------------
  // INPUT HANDLING
  // --------------------------------------------------

  const set = (k) => (e) => {
    const value = e.target.value;

    setF((previous) => ({
      ...previous,
      [k]: value
    }));
  };

  // --------------------------------------------------
  // PROFILE PHOTO
  // --------------------------------------------------

  const onPhoto = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const ok = /\.(jpe?g|png|webp)$/i.test(file.name);

    if (!ok) {
      setErrors((previous) => ({
        ...previous,
        photo: t("photoFormatError")
      }));

      return;
    }

    if (file.size > MAX_MB * 1024 * 1024) {
      setErrors((previous) => ({
        ...previous,
        photo: t("photoSizeError", {
          size: MAX_MB
        })
      }));

      return;
    }

    setErrors((previous) => ({
      ...previous,
      photo: undefined
    }));

    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  // --------------------------------------------------
  // FORM VALIDATION
  // --------------------------------------------------

  const validate = () => {
    const e = {};

    if (f.full_name.trim().length < 2) {
      e.full_name = t("fullNameError");
    }

    if (!EMAIL_RE.test(f.email.trim())) {
      e.email = t("emailError");
    }

    if (!PHONE_RE.test(cleanPhone(f.phone))) {
      e.phone = t("phoneError");
    }

    if (
      f.password.length < 8 ||
      !/[A-Za-z]/.test(f.password) ||
      !/\d/.test(f.password)
    ) {
      e.password = t("passwordError");
    }

    if (f.confirm_password !== f.password) {
      e.confirm_password = t("confirmPasswordError");
    }

    if (f.address.trim().length < 5) {
      e.address = t("addressError");
    }

    if (!PHONE_RE.test(cleanPhone(f.emergency_contact))) {
      e.emergency_contact = t("emergencyContactError");
    }

    if (!photo) {
      e.photo = t("photoRequiredError");
    }

    return e;
  };

  // --------------------------------------------------
  // REGISTER
  // --------------------------------------------------

  const submit = async (ev) => {
    ev.preventDefault();

    setServerError("");

    const e = validate();

    setErrors(e);

    if (Object.keys(e).length) {
      return;
    }

    if (!captchaToken) {
      setCaptchaError(
        t("captchaRequired")
      );

      return;
    }

    const form = new FormData();

    Object.entries(f).forEach(([k, v]) => {
      form.append(
        k,
        k === "phone"
          ? "+91" + cleanPhone(v)
          : k === "emergency_contact"
          ? "+91" + cleanPhone(v)
          : v.trim ? v.trim() : v
      );
    });

    form.set("password", f.password);
    form.set("confirm_password", f.confirm_password);

    form.set("turnstile_token", captchaToken);

    form.append("profile_photo", photo);

    setBusy(true);

    try {
      await api.register(form);

      navigate("/login", {
        state: {
          registered: true
        }
      });

    } catch (err) {
      setServerError(err.message);

      // Turnstile tokens are single-use.
      setCaptchaToken("");

      if (window.turnstile && captchaRef.current) {
        window.turnstile.reset();
      }

    } finally {
      setBusy(false);
    }
  };

  // --------------------------------------------------
  // FORM FIELD COMPONENT
  // --------------------------------------------------

  const field = (
    k,
    label,
    type = "text",
    rest = {}
  ) => (
    <label
      className={`field astra-register-field ${
        errors[k] ? "has-error" : ""
      }`}
      key={k}
    >
      <span>{label}</span>

      <input
        type={type}
        value={f[k]}
        onChange={set(k)}
        {...rest}
      />

      {errors[k] && (
        <em>{errors[k]}</em>
      )}
    </label>
  );

  // --------------------------------------------------
  // PAGE
  // --------------------------------------------------

  return (
    <section className="auth-page astra-auth-page astra-register-page">

      <div className="astra-auth-orb astra-auth-orb-one" />
      <div className="astra-auth-orb astra-auth-orb-two" />

      <div className="astra-register-layout">

        {/* LEFT INFORMATION PANEL */}

        <div className="astra-register-info">

          <div className="astra-auth-brand-icon">
            <ShieldCheck size={34} />
          </div>

          <span className="astra-auth-eyebrow">
            {t("joinAstraAid")}
          </span>

          <h1>
            {t("registerHeroLine1")}
            <br />
            {t("registerHeroLine2")}
          </h1>

          <p>
            {t("registerHeroDescription")}
          </p>

          <div className="astra-register-visual">

            <div className="astra-register-shield">
              <UserPlus size={65} />
            </div>

            <div className="astra-auth-float astra-auth-float-one">
              <HeartPulse size={20} />
              <span>{t("emergencySupport")}</span>
            </div>

            <div className="astra-auth-float astra-auth-float-two">
              <MapPin size={20} />
              <span>{t("locationSharing")}</span>
            </div>

            <div className="astra-auth-float astra-auth-float-three">
              <LockKeyhole size={19} />
              <span>{t("secureAccount")}</span>
            </div>

          </div>

          <div className="astra-auth-security">
            <ShieldCheck size={17} />
            {t("registerSafetyNote")}
          </div>

        </div>

        {/* REGISTRATION FORM */}

        <div className="astra-register-form-side">

          <form
            className="card auth-card wide astra-auth-card astra-register-card"
            onSubmit={submit}
            noValidate
          >

            <div className="astra-auth-form-icon">
              <UserPlus size={25} />
            </div>

            <span className="astra-form-label">
              {t("createYourAccount")}
            </span>

            <h2>{t("registerTitle")}</h2>

            <p className="muted">
              {t("registerDescription")}
            </p>

            {/* PROFILE PHOTO */}

            <div className="astra-register-photo-section">

              <div
                className={`photo-preview astra-register-preview ${
                  errors.photo ? "has-error" : ""
                }`}
              >

                {preview ? (
                  <img
                    src={preview}
                    alt={t("profilePreview")}
                  />
                ) : (
                  <Camera size={32} />
                )}

              </div>

              <div className="astra-register-photo-info">

                <strong>{t("profilePhoto")}</strong>

                <label className="btn btn-ghost btn-sm file-btn astra-upload-btn">

                  {preview
                    ? t("changePhoto")
                    : t("uploadPhoto")}

                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={onPhoto}
                    hidden
                  />

                </label>

                <small className="muted">
                  {t("photoInstructions", {
                    size: MAX_MB
                  })}
                </small>

                {errors.photo && (
                  <em className="err">
                    {errors.photo}
                  </em>
                )}

              </div>

            </div>

            {/* PERSONAL INFORMATION */}

            <div className="astra-register-section-title">
              <UserPlus size={17} />
              {t("personalInformation")}
            </div>

            <div className="form-grid astra-register-grid">

              {field(
                "full_name",
                t("fullName"),
                "text",
                {
                  autoComplete: "name"
                }
              )}

              {field(
                "email",
                t("emailAddress"),
                "email",
                {
                  autoComplete: "email"
                }
              )}

              <label
                className={`field astra-register-field ${
                  errors.phone ? "has-error" : ""
                }`}
              >
                <span>{t("phoneNumber")}</span>

                <div className="astra-phone-input">
                  <span className="astra-phone-prefix">+91</span>

                  <input
                    type="tel"
                    value={f.phone}
                    onChange={(e) =>
                      set("phone")({
                        target: {
                          value: e.target.value.replace(/\D/g, "").slice(0, 10)
                        }
                      })
                    }
                    autoComplete="tel-national"
                    placeholder="9876543210"
                    maxLength={10}
                    inputMode="numeric"
                  />
                </div>

                {errors.phone && <em>{errors.phone}</em>}
              </label>

              <label
  className={`field astra-register-field ${
    errors.emergency_contact ? "has-error" : ""
  }`}
>
  <span>{t("emergencyContact")}</span>

  <div className="astra-phone-input">
    <span className="astra-phone-prefix">+91</span>
    <input
      type="tel"
      value={f.emergency_contact}
      onChange={(e) =>
        set("emergency_contact")({
          target: {
            value: e.target.value.replace(/\D/g, "").slice(0, 10)
          }
        })
      }
      autoComplete="tel-national"
      placeholder="9876543210"
      maxLength={10}
      inputMode="numeric"
    />
  </div>

  {errors.emergency_contact && <em>{errors.emergency_contact}</em>}
</label>

              {field(
                "password",
                t("password"),
                "password",
                {
                  autoComplete: "new-password"
                }
              )}

              {field(
                "confirm_password",
                t("confirmPassword"),
                "password",
                {
                  autoComplete: "new-password"
                }
              )}

              <div className="span-2">

                {field(
                  "address",
                  t("residentialAddress"),
                  "text",
                  {
                    autoComplete: "street-address"
                  }
                )}

              </div>

              <label className="field astra-register-field">

                <span>{t("bloodGroup")}</span>

                <select
                  value={f.blood_group}
                  onChange={set("blood_group")}
                >

                  <option value="">
                    {t("preferNotToSay")}
                  </option>

                  {BLOOD_GROUPS.map((b) => (
                    <option key={b}>
                      {b}
                    </option>
                  ))}

                </select>

              </label>

            </div>

            {/* CAPTCHA VERIFICATION */}

            <div className="astra-register-section-title">

              <ShieldCheck size={17} />

              {t("securityVerification")}

            </div>

            <div className="otp-demo-box">

              <p className="muted">
                {t("securityInstructions")}
              </p>

              <div
                ref={captchaRef}
                className="astra-turnstile-container"
              />

              {captchaError && (
                <div className="alert alert-error">
                  {captchaError}
                </div>
              )}

              {captchaToken && (
                <div className="otp-success">
                  <ShieldCheck size={20} />
                  {t("securityCompleted")}
                </div>
              )}

            </div>

            {/* ACCOUNT SECURITY */}

            <div className="astra-register-section-title astra-register-security-title">

              <Activity size={17} />

              {t("accountSecurity")}

            </div>

            {serverError && (
              <div className="alert alert-error">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-block astra-auth-submit"
              disabled={busy}
            >

              {busy ? (
                <>
                  <Loader2
                    size={18}
                    className="spin"
                  />

                  {t("pleaseWait")}
                </>
              ) : (
                <>
                  {t("createAccount")}

                  <ArrowRight size={19} />
                </>
              )}

            </button>

            <p className="auth-alt">

              {t("alreadyRegistered")}{" "}

              <Link to="/login">
                {t("login")}
              </Link>

            </p>

            <div className="astra-auth-footer">

              <ShieldCheck size={15} />

              {t("secureInformationFooter")}

            </div>

          </form>

        </div>

      </div>

    </section>
  );
}