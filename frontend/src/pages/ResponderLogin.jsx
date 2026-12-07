import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Loader2,
  LockKeyhole,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function ResponderLogin() {
  const { hasResponder, loginResponder, notice } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (hasResponder) return <Navigate to="/responder" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      await loginResponder(email.trim(), password);
      navigate("/responder", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth-page astra-auth-page">
      <div className="astra-auth-orb astra-auth-orb-one" />
      <div className="astra-auth-orb astra-auth-orb-two" />

      <div className="astra-auth-layout">
        <div className="astra-auth-info">
          <div className="astra-auth-brand-icon">
            <Activity size={34} />
          </div>

          <span className="astra-auth-eyebrow">
            ASTRAAID RESPONSE NETWORK
          </span>

          <h1>
            Responder
            <br />
            Portal Access
          </h1>

          <p>
            Receive emergency assignments, coordinate response
            activities, and share your live location with the
            AstraAid command centre.
          </p>

          <div className="astra-auth-visual">
            <div className="astra-auth-shield">
              <Activity size={76} />
            </div>

            <div className="astra-auth-float astra-auth-float-one">
              <ShieldCheck size={21} />
              <span>Emergency Assignments</span>
            </div>

            <div className="astra-auth-float astra-auth-float-two">
              <MapPin size={20} />
              <span>Live GPS Sharing</span>
            </div>

            <div className="astra-auth-float astra-auth-float-three">
              <Activity size={20} />
              <span>Response Coordination</span>
            </div>
          </div>

          <div className="astra-auth-security">
            <LockKeyhole size={17} />
            Authorized Responder Access
          </div>
        </div>

        <div className="astra-auth-form-side">
          <form
            className="card auth-card astra-auth-card"
            onSubmit={submit}
          >
            <div className="astra-auth-form-icon">
              <Activity size={25} />
            </div>

            <span className="astra-form-label">
              RESPONDER PORTAL
            </span>

            <h2>Responder Login</h2>

            <p className="muted">
              Sign in using the credentials provided by your administrator.
            </p>

            {notice && (
              <div className="alert alert-warn">{notice}</div>
            )}

            <label className="field astra-auth-field">
              <span>Email Address</span>
              <input
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </label>

            <label className="field astra-auth-field">
              <span>Password</span>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </label>

            {error && (
              <div className="alert alert-error">{error}</div>
            )}

            <button
              className="btn btn-primary btn-block astra-auth-submit"
              disabled={busy}
            >
              {busy ? (
                <>
                  <Loader2 size={18} className="spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in as Responder
                  <ArrowRight size={19} />
                </>
              )}
            </button>

            <p className="auth-alt">
              <Link to="/login">Back to User Login</Link>
            </p>

            <div className="astra-auth-footer">
              <ShieldCheck size={15} />
              Secure Responder Authentication
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
