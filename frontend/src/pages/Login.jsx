import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  Loader2,
  ShieldCheck,
  LockKeyhole,
  HeartPulse,
  Activity,
  ArrowRight,
  Shield,
  MapPin,
  Users
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";
import { useTranslation } from "react-i18next";

export default function Login() {
  const { hasUser, loginUser, notice } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (hasUser) return <Navigate to="/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      await loginUser(email.trim(), password);

      navigate(
        location.state?.from && location.state.from !== "/admin"
          ? location.state.from
          : "/dashboard",
        { replace: true }
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth-page astra-auth-page">

      <div className="astra-auth-orb astra-auth-orb-one" />
      <div className="astra-auth-orb astra-auth-orb-two" />

      <div className="astra-auth-layout">

        {/* LEFT INFORMATION PANEL */}
        <div className="astra-auth-info">

          <div className="astra-auth-brand-icon">
            <ShieldCheck size={34} />
          </div>

          <span className="astra-auth-eyebrow">
            {t("astraAidSecurity")}
          </span>

          <h1>
            {t("yourSafety")}
            <br />
            {t("ourPriority")}
          </h1>

          <p>
            {t("loginPanelDescription")}
          </p>

          <div className="astra-auth-visual">

            <div className="astra-auth-shield">
              <ShieldCheck size={76} />
            </div>

            <div className="astra-auth-float astra-auth-float-one">
              <HeartPulse size={21} />
              <span>{t("emergencySupport")}</span>
            </div>

            <div className="astra-auth-float astra-auth-float-two">
              <MapPin size={20} />
              <span>{t("gpsLocation")}</span>
            </div>

            <div className="astra-auth-float astra-auth-float-three">
              <Activity size={20} />
              <span>{t("quickResponse")}</span>
            </div>

          </div>

          <div className="astra-auth-security">
            <LockKeyhole size={17} />
            {t("secureAccountAccess")}
          </div>

        </div>

        {/* LOGIN FORM */}
        <div className="astra-auth-form-side">

          <form
            className="card auth-card astra-auth-card"
            onSubmit={submit}
          >

            <div className="astra-auth-form-icon">
              <LockKeyhole size={25} />
            </div>

            <span className="astra-form-label">
              {t("welcomeBack")}
            </span>

            <h2>{t("loginTitle")}</h2>

            <p className="muted">
              {t("loginDescription")}
            </p>

            {location.state?.registered && (
              <div className="alert alert-ok">
                {t("accountCreated")}
              </div>
            )}

            {notice && (
              <div className="alert alert-warn">
                {notice}
              </div>
            )}

            <label className="field astra-auth-field">
              <span>{t("emailAddress")}</span>

              <input
                type="email"
                placeholder={t("enterEmailPlaceholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </label>

            <label className="field astra-auth-field">
              <span>{t("password")}</span>

              <input
                type="password"
                placeholder={t("enterPasswordPlaceholder")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </label>

            {error && (
              <div className="alert alert-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-block astra-auth-submit"
              disabled={busy}
            >
              {busy ? (
                <>
                  <Loader2 size={18} className="spin" />
                  {t("pleaseWait")}
                </>
              ) : (
                <>
                  {t("login")}
                  <ArrowRight size={19} />
                </>
              )}
            </button>

            <p className="auth-alt">
              {t("newHere")}{" "}
              <Link to="/register">
                {t("createAccount")}
              </Link>
            </p>

            <div className="astra-auth-divider">
              <span>{t("orLabel")}</span>
            </div>

            {/* ADMIN LOGIN */}
            <p className="auth-alt astra-admin-link">
              <Shield size={16} />
              <Link to="/admin/login">
                {t("adminLogin")}
              </Link>
            </p>

            {/* RESPONDER LOGIN */}
            <p className="auth-alt astra-admin-link">
              <Users size={16} />
              <Link to="/responder/login">
                Responder Login
              </Link>
            </p>

            <div className="astra-auth-footer">
              <ShieldCheck size={15} />
              {t("accountAccessProtected")}
            </div>

          </form>

        </div>
      </div>
    </section>
  );
}