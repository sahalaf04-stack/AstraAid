import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import Logo from "./Logo.jsx";
import Avatar from "./Avatar.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar({ variant = "public" }) {
  const { hasUser, hasAdmin, user, admin, logout } = useAuth();
  const { t, i18n } = useTranslation();

  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const close = () => setOpen(false);

  const doLogout = () => {
    close();
    logout(variant === "admin" ? "admin" : "user");
    navigate(variant === "admin" ? "/admin/login" : "/");
  };

  const changeLanguage = (event) => {
    i18n.changeLanguage(event.target.value);
  };

  return (
    <header className={`navbar ${variant === "admin" ? "navbar-dark" : ""}`}>
      <div className="container navbar-inner">
        <Logo
          to={variant === "admin" ? "/admin" : hasUser ? "/dashboard" : "/"}
          light={variant === "admin"}
        />

        <button
          className="icon-btn nav-toggle"
          onClick={() => setOpen(!open)}
          aria-label={t("menu")}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav
          className={`nav-links ${open ? "open" : ""}`}
          onClick={close}
        >
          <select
            className="language-selector"
            value={i18n.resolvedLanguage || i18n.language}
            onChange={changeLanguage}
            onClick={(e) => e.stopPropagation()}
            aria-label={t("selectLanguage")}
          >
            <option value="en">English</option>
            <option value="kn">ಕನ್ನಡ</option>
            <option value="hi">हिन्दी</option>
            <option value="ml">മലയാളം</option>
            <option value="ta">தமிழ்</option>
            <option value="te">తెలుగు</option>
          </select>

          {variant === "public" && (
            <>
              <a href="/#about">{t("about")}</a>
              <a href="/#how-it-works">{t("howItWorks")}</a>
              <a href="/#safety">{t("safety")}</a>

              <Link
                to="/responder/login"
                className="btn btn-ghost btn-sm"
              >
                Responder Login
              </Link>

              {hasUser && (
                <Link to="/dashboard" className="btn btn-primary btn-sm">
                  {t("dashboard")}
                </Link>
              )}

              {hasAdmin && (
                <Link to="/admin" className="btn btn-primary btn-sm">
                  {t("adminDashboard")}
                </Link>
              )}

              {!hasUser && !hasAdmin && (
                <>
                  <Link to="/login" className="btn btn-ghost btn-sm">
                    {t("login")}
                  </Link>

                  <Link to="/register" className="btn btn-primary btn-sm">
                    {t("register")}
                  </Link>
                </>
              )}
            </>
          )}

          {variant === "user" && (
            <>
              <NavLink to="/dashboard">{t("dashboard")}</NavLink>
              <NavLink to="/history">{t("emergencyHistory")}</NavLink>
              <NavLink to="/profile">{t("profile")}</NavLink>

              <span className="nav-user">
                <Avatar
                  src={user?.profile_photo}
                  name={user?.full_name}
                  size={32}
                />
                {user?.full_name?.split(" ")[0]}
              </span>

              <button className="btn btn-ghost btn-sm" onClick={doLogout}>
                <LogOut size={16} />
                {t("logout")}
              </button>
            </>
          )}

          {variant === "admin" && (
            <>
              <span className="nav-user light">{admin?.email}</span>

              <button
                className="btn btn-outline-light btn-sm"
                onClick={doLogout}
              >
                <LogOut size={16} />
                {t("logout")}
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}