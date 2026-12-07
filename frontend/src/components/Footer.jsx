import { Link } from "react-router-dom";
import Logo from "./Logo.jsx";
import { EMERGENCY_NUMBER } from "../constants.js";
import { useTranslation } from "react-i18next";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo light />
          <p>{t("footerDescription")}</p>
        </div>

        <div>
          <h4>{t("platform")}</h4>
          <a href="/#about">{t("about")}</a>
          <a href="/#how-it-works">{t("howItWorks")}</a>
          <a href="/#safety">{t("safety")}</a>
        </div>

        <div>
          <h4>{t("account")}</h4>
          <Link to="/register">{t("register")}</Link>
          <Link to="/login">{t("userLogin")}</Link>
          <Link to="/admin/login">{t("adminLogin")}</Link>
        </div>

        <div>
          <h4>{t("realEmergency")}</h4>
          <p>
            {t("call")} <strong>{EMERGENCY_NUMBER}</strong> {t("emergencyImmediately")}
          </p>
        </div>
      </div>

      <div className="container footer-bottom">
        {t("footerDisclaimer")}
      </div>
    </footer>
  );
}