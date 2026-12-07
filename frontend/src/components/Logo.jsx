import { Link } from "react-router-dom";

export default function Logo({ to = "/", light = false }) {
  return (
    <Link to={to} className={`logo ${light ? "logo-light" : ""}`} aria-label="AstraAid home">
      <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#C8102E" /><path d="M26 14h12v12h12v12H38v12H26V38H14V26h12z" fill="#fff" /></svg>
      <span>AstraAid</span>
    </Link>
  );
}
