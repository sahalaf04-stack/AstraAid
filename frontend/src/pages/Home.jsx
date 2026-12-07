import { Link } from "react-router-dom";
import {
  ArrowRight,
  Camera,
  Lock,
  MapPin,
  MonitorSmartphone,
  Phone,
  User,
  ShieldCheck,
  Activity,
  Clock,
  ArrowUpRight
} from "lucide-react";

import { CATEGORY_LIST, EMERGENCY_NUMBER } from "../constants.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useTranslation } from "react-i18next";

export default function Home() {
  const { hasUser, hasAdmin } = useAuth();
  const { t } = useTranslation();

  const categoryKeys = {
    medical: "medicalSOS",
    fire: "fireSOS",
    accident: "accidentSOS",
    police: "policeSOS"
  };

  const descriptionKeys = {
    medical: "medicalDescription",
    fire: "fireDescription",
    accident: "accidentDescription",
    police: "policeDescription"
  };

  return (
    <main className="astra-home">

      {/* HERO SECTION */}
      <section className="astra-hero">
        <div className="astra-orb orb-one" />
        <div className="astra-orb orb-two" />

        <div className="container astra-hero-grid">

          <div className="astra-hero-content">
            <div className="astra-eyebrow">
              <span className="astra-live-dot" />
              {t("platformTagline")}
            </div>

            <h1>
              {t("heroHeading")}
            </h1>

            <p className="astra-hero-description">
              {t("heroDescription")}
            </p>

            <div className="hero-actions">
              {hasUser || hasAdmin ? (
                <Link
                  to={hasUser ? "/dashboard" : "/admin"}
                  className="astra-primary-btn"
                >
                  {t("openDashboard")}
                  <ArrowRight size={19} />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="astra-primary-btn">
                    {t("createAccount")}
                    <ArrowRight size={19} />
                  </Link>

                  <Link to="/login" className="astra-secondary-btn">
                    {t("login")}
                  </Link>
                </>
              )}
            </div>

            <div className="astra-trust">
              <ShieldCheck size={19} />
              <span>{t("smartEmergencyReporting")}</span>
            </div>
          </div>

          {/* 3D EMERGENCY PANEL */}
          <div className="astra-visual">

            <div className="astra-floating floating-top">
              <Activity size={18} />
              <span>{t("emergencyMonitoring")}</span>
            </div>

            <div className="astra-main-card">

              <div className="astra-card-header">
                <div>
                  <span className="astra-small-label">ASTRAAID</span>
                  <h3>{t("alertIllustration")}</h3>
                </div>

                <span className="astra-live-badge">
                  <span /> {t("liveLabel")}
                </span>
              </div>

              <div className="astra-user-card">
                <div className="astra-user-icon">
                  <User size={26} />
                </div>

                <div className="astra-user-info">
                  <strong>{t("registeredUser")}</strong>
                  <span>{t("profileDetails")}</span>
                </div>

                <span className="status status-new">
                  {t("new")}
                </span>
              </div>

              <div className="astra-category-list">
                {CATEGORY_LIST.map((c) => (
                  <div
                    className="astra-category-row"
                    key={c.key}
                    style={{ "--category-color": c.color }}
                  >
                    <div className="astra-category-icon">
                      <c.Icon size={19} />
                    </div>

                    <span>{t(categoryKeys[c.slug], c.label)}</span>

                    <ArrowUpRight size={16} />
                  </div>
                ))}
              </div>

              <div className="astra-location">
                <MapPin size={18} />
                <div>
                  <strong>{t("gpsMap")}</strong>
                  <span>{t("locationSharingSupport")}</span>
                </div>
                <ShieldCheck size={20} />
              </div>
            </div>

            <div className="astra-floating floating-bottom">
              <Clock size={18} />
              <span>{t("emergencyAssistancePlatform")}</span>
            </div>

          </div>
        </div>
      </section>

      {/* EMERGENCY CATEGORIES */}
      <section className="section astra-section" id="categories">
        <div className="container">

          <div className="astra-section-heading">
            <span className="astra-section-label">{t("emergencyServicesLabel")}</span>
            <h2>{t("fourEmergencies")}</h2>
            <p>{t("categoryDescription")}</p>
          </div>

          <div className="grid-4 astra-category-grid">
            {CATEGORY_LIST.map((c, index) => (
              <div
                className="card cat-card astra-cat-card"
                key={c.key}
                style={{
                  "--c": c.color,
                  "--soft": c.soft,
                  "--card-index": index
                }}
              >
                <div className="astra-cat-top">
                  <div className="cat-icon astra-cat-icon">
                    <c.Icon size={29} />
                  </div>

                  <span className="astra-card-number">
                    0{index + 1}
                  </span>
                </div>

                <h3>{t(categoryKeys[c.slug], c.label)}</h3>

                <p>
                  {t(descriptionKeys[c.slug], c.description)}
                </p>

                <div className="astra-card-line" />
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ABOUT */}
      <section className="section astra-about" id="about">
        <div className="container split">

          <div className="astra-about-content">
            <span className="astra-section-label">{t("aboutAstraAidLabel")}</span>

            <h2>{t("aboutErescue")}</h2>

            <p>{t("aboutDescription1")}</p>
            <p>{t("aboutDescription2")}</p>

            <div className="astra-about-highlight">
              <ShieldCheck size={24} />
              <span>
                {t("designedAccessible")}
              </span>
            </div>
          </div>

          <div className="astra-feature-panel">

            <div className="astra-feature-heading">
              <ShieldCheck size={23} />
              <strong>{t("platformFeatures")}</strong>
            </div>

            <ul className="feature-list">
              <li>
                <Camera size={21} />
                <span>
                  <strong>{t("photoIdentification")}</strong>
                  {t("photoDescription")}
                </span>
              </li>

              <li>
                <MapPin size={21} />
                <span>
                  <strong>{t("gpsMaps")}</strong>
                  {t("gpsDescription")}
                </span>
              </li>

              <li>
                <Lock size={21} />
                <span>
                  <strong>{t("secureAccounts")}</strong>
                  {t("secureDescription")}
                </span>
              </li>

              <li>
                <MonitorSmartphone size={21} />
                <span>
                  <strong>{t("allScreens")}</strong>
                  {t("screensDescription")}
                </span>
              </li>
            </ul>

          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section astra-section" id="how-it-works">
        <div className="container">

          <div className="astra-section-heading">
            <span className="astra-section-label">{t("simpleProcess")}</span>
            <h2>{t("howItWorks")}</h2>
          </div>

          <ol className="steps astra-steps">
            <li>
              <h3>{t("registerStep")}</h3>
              <p>{t("registerStepDescription")}</p>
            </li>

            <li>
              <h3>{t("chooseSOS")}</h3>
              <p>{t("chooseSOSDescription")}</p>
            </li>

            <li>
              <h3>{t("shareLocation")}</h3>
              <p>{t("shareLocationDescription")}</p>
            </li>

            <li>
              <h3>{t("followStatus")}</h3>
              <p>{t("followStatusDescription")}</p>
            </li>
          </ol>

        </div>
      </section>

      {/* SAFETY */}
      <section className="section astra-safety" id="safety">
        <div className="container split">

          <div>
            <span className="astra-safety-label">{t("safetyMatters")}</span>
            <h2>{t("safetyInformation")}</h2>
            <p>{t("safetyDescription")}</p>
          </div>

          <div className="astra-emergency-box">
            <div className="astra-phone-icon">
              <Phone size={29} />
            </div>

            <div>
              <span>{t("realEmergency")}</span>
              <strong>{EMERGENCY_NUMBER}</strong>
              <p>{t("emergencyNumberDescription")}</p>
            </div>

          </div>
        </div>
      </section>

    </main>
  );
}