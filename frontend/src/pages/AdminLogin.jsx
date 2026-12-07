import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  Loader2,
  ShieldCheck,
  LockKeyhole,
  HeartPulse,
  Activity,
  ArrowRight,
  Shield,
  MapPin,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";
import { useTranslation } from "react-i18next";

export default function AdminLogin() {
  const { hasAdmin, loginAdmin, notice } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (hasAdmin) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      await loginAdmin(email.trim(), password);
      navigate("/admin", { replace: true });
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
            ASTRAAID ADMINISTRATION
          </span>

          <h1>
            Command
            <br />
            Centre Access
          </h1>

          <p>
            Manage emergency requests, monitor response activities,
            and coordinate assistance through the AstraAid
            administration dashboard.
          </p>

          <div className="astra-auth-visual">

            <div className="astra-auth-shield">
              <ShieldCheck size={76} />
            </div>

            <div className="astra-auth-float astra-auth-float-one">
              <HeartPulse size={21} />
              <span>Emergency Monitoring</span>
            </div>

            <div className="astra-auth-float astra-auth-float-two">
              <MapPin size={20} />
              <span>Live Location Tracking</span>
            </div>

            <div className="astra-auth-float astra-auth-float-three">
              <Activity size={20} />
              <span>Response Management</span>
            </div>

          </div>

          <div className="astra-auth-security">
            <LockKeyhole size={17} />
            Restricted Administrator Access
          </div>

        </div>

        {/* ADMIN LOGIN FORM */}
        <div className="astra-auth-form-side">

          <form
            className="card auth-card astra-auth-card"
            onSubmit={submit}
          >

            <div className="astra-auth-form-icon">
              <ShieldCheck size={25} />
            </div>

            <span className="astra-form-label">
              ADMINISTRATOR PORTAL
            </span>

            <h2>Administrator Login</h2>

            <p className="muted">
              Sign in to access the AstraAid control dashboard.
            </p>

            {notice && (
              <div className="alert alert-warn">
                {notice}
              </div>
            )}

            <label className="field astra-auth-field">
              <span>Admin Email Address</span>

              <input
                type="email"
                placeholder="Enter your admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
              />
            </label>

            <label className="field astra-auth-field">
              <span>Password</span>

              <input
                type="password"
                placeholder="Enter your password"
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
                  Sign in as Administrator
                  <ArrowRight size={19} />
                </>
              )}
            </button>

            <div className="astra-auth-divider">
              <span>{t("orLabel")}</span>
            </div>

            <p className="auth-alt astra-admin-link">
              <Shield size={16} />
              <Link to="/login">
                Back to User Login
              </Link>
            </p>

            <div className="astra-auth-footer">
              <ShieldCheck size={15} />
              Secure Administrator Authentication
            </div>

          </form>

        </div>
      </div>
    </section>
  );
}