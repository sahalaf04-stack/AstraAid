import { Phone } from "lucide-react";
import { useTranslation } from "react-i18next";

// Always available, even offline.
const NUMBERS = [
  { n: "112", key: "allEmergencies" },
  { n: "100", key: "police" },
  { n: "101", key: "fire" },
  { n: "102", key: "ambulance" },
  { n: "108", key: "emergencyAmbulance" },
  { n: "1091", key: "womenHelpline" },
];

export default function EmergencyNumbers() {
  const { t } = useTranslation();

  return (
    <section className="card numbers">
      <h2>{t("emergencyNumbersTitle")}</h2>
      <p className="muted">{t("emergencyNumbersDescription")}</p>

      <div className="numbers-grid">
        {NUMBERS.map((x) => (
          <a
            key={x.n}
            href={`tel:${x.n}`}
            className="number-chip"
          >
            <Phone size={16} />
            <strong>{x.n}</strong>
            <span>{t(x.key)}</span>
          </a>
        ))}
      </div>
    </section>
  );
}