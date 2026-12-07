import { useTranslation } from "react-i18next";
import { CATEGORIES, STATUS_LABEL, responseLabel } from "../constants.js";

const statusKeys = {
  NEW: "statusNew",
  ACKNOWLEDGED: "statusAcknowledged",
  DISPATCHED: "statusDispatched",
  RESOLVED: "statusResolved",
  CANCELLED: "statusCancelled",
};

const categoryKeys = {
  MEDICAL: "badgeMedical",
  FIRE: "badgeFire",
  ACCIDENT: "badgeAccident",
  POLICE: "badgePolice",
};

const responseKeys = {
  Pending: "responsePending",
  Responded: "responseResponded",
  Resolved: "responseResolved",
  Cancelled: "responseCancelled",
};

export function StatusBadge({ status }) {
  const { t } = useTranslation();

  return (
    <span className={`status status-${(status || "").toLowerCase()}`}>
      {t(statusKeys[status], STATUS_LABEL[status] || status)}
    </span>
  );
}

export function CategoryBadge({ category }) {
  const { t } = useTranslation();
  const c = CATEGORIES[category];

  if (!c) return <span className="cat-badge">{category}</span>;

  return (
    <span
      className="cat-badge"
      style={{ background: c.soft, color: c.color }}
    >
      <c.Icon size={14} />
      {t(categoryKeys[category], c.short)}
    </span>
  );
}

export function ResponseBadge({ status }) {
  const { t } = useTranslation();
  const label = responseLabel(status);

  return (
    <span className={`resp resp-${label.toLowerCase()}`}>
      {t(responseKeys[label], label)}
    </span>
  );
}