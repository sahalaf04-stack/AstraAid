import { User } from "lucide-react";
import { photoUrl } from "../services/api.js";
import { useTranslation } from "react-i18next";

// Shows the registered photo. Only if no photo exists is a neutral silhouette shown.
export default function Avatar({ src, name, size = 48 }) {
  const url = photoUrl(src);
  const { t } = useTranslation();

  return url ? (
    <img
      className="avatar"
      src={url}
      alt={name ? t("profilePhotoOf", { name }) : t("profilePhoto")}
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      className="avatar avatar-empty"
      style={{ width: size, height: size }}
      aria-label={t("noPhoto")}
    >
      <User size={size * 0.5} />
    </span>
  );
}