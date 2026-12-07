import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Loader2,
  MapPin,
  MapPinOff,
  Navigation,
  Phone,
  PhoneOff,
  Search,
} from "lucide-react";

import useGeolocation from "../hooks/useGeolocation.js";
import { cache } from "../services/offlineStore.js";
import NearbyMap from "./NearbyMap.jsx";

import {
  SERVICE_LIST,
  SERVICE_TYPES,
  formatDate,
} from "../constants.js";

const RADII = [3000, 5000, 10000];

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export default function NearbyServices() {
  const { t } = useTranslation();
  const geo = useGeolocation();

  const [radius, setRadius] = useState(3000);

  const [data, setData] = useState(() => {
    const saved = cache.get("nearby");
    return saved ? { ...saved, fromCache: true } : null;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);

  const serviceLabelKeys = {
    hospital: "hospitals",
    police: "policeStations",
    fire_station: "fireStations",
    ambulance: "ambulanceServices",
    medical_centre: "medicalCentres",
    pharmacy: "pharmacies",
  };

  const serviceSingleKeys = {
    hospital: "hospital",
    police: "policeStation",
    fire_station: "fireStation",
    ambulance: "ambulanceService",
    medical_centre: "medicalCentre",
    pharmacy: "pharmacy",
  };

  const load = async (coords, r) => {
    if (!coords) return;

    setLoading(true);
    setError("");
    setSelected(null);

    try {
      const params = new URLSearchParams({
        lat: String(coords.latitude),
        lon: String(coords.longitude),
        radius: String(r),
      });

      const response = await fetch(
        `${API_BASE_URL}/api/nearby-services/?${params.toString()}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || t("nearbyLoadError")
        );
      }

      if (!result.success) {
        throw new Error(t("nearbyRetrieveError"));
      }

      const services = (result.services || []).map((service) => ({
        ...service,
        distance: Number(service.distance),
        tel: service.phone
          ? String(service.phone).replace(/[^\d+]/g, "")
          : null,
      }));

      const fresh = {
        coords: {
          latitude: coords.latitude,
          longitude: coords.longitude,
        },
        services,
        savedAt: new Date().toISOString(),
        radius: r,
      };

      cache.set("nearby", fresh);

      setData({
        ...fresh,
        fromCache: false,
        stale: Boolean(result.stale),
      });

    } catch (e) {
      console.error("Nearby services error:", e);

      if (data) {
        setError(t("nearbyRefreshError"));
      } else {
        setError(e.message || t("nearbyLoadError"));
      }

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (geo.coords) {
      load(geo.coords, radius);
    }
  }, [geo.coords]); // eslint-disable-line

  const changeRadius = (r) => {
    setRadius(r);

    if (geo.coords) {
      load(geo.coords, r);
    }
  };

  const services = data?.services || [];

  const shown = useMemo(
    () =>
      services
        .filter((s) => filter === "all" || s.type === filter)
        .slice(0, 30),
    [services, filter]
  );

  const counts = (key) =>
    services.filter((s) => s.type === key).length;

  const mapCenter = data?.coords;

  return (
    <section className="card nearby">

      <div className="row-between nearby-head">

        <div>
          <h2>{t("nearbyEmergencyServices")}</h2>

          <p className="muted">
            {t("nearbyServicesDescription")}
          </p>
        </div>

        {geo.coords && (
          <label className="radius">

            <span>{t("searchRadius")}</span>

            <select
              value={radius}
              onChange={(e) =>
                changeRadius(Number(e.target.value))
              }
              disabled={loading}
            >
              {RADII.map((r) => (
                <option key={r} value={r}>
                  {r / 1000} km
                </option>
              ))}
            </select>

          </label>
        )}

      </div>

      {data?.fromCache && (
        <div className="alert alert-warn">
          {t("cachedNearbyNotice")}{" "}
          {formatDate(data.savedAt)}.
        </div>
      )}

      {data?.stale && (
        <div className="alert alert-warn">
          {t("staleNearbyNotice")}
        </div>
      )}

      {!geo.coords && geo.status === "idle" && (
        <div className="nearby-start">

          <MapPin size={26} />

          <p>
            {data
              ? t("updateCurrentLocation")
              : t("shareLocationNearby")}
          </p>

          <button
            className="btn btn-primary"
            onClick={geo.locate}
          >
            <Search size={18} />
            {t("searchNearbyLocations")}
          </button>

        </div>
      )}

      {(loading || geo.status === "locating") && (
        <div className="geo geo-locating">
          <Loader2 size={18} className="spin" />

          {geo.status === "locating"
            ? t("gettingLocation")
            : t("searchingNearbyServices")}
        </div>
      )}

      {geo.status === "unavailable" && (
        <div className="alert alert-warn">

          <MapPinOff
            size={16}
            style={{ verticalAlign: "-3px" }}
          />

          {geo.message} {t("allowBrowserLocation")}{" "}

          <button
            className="link-btn"
            onClick={geo.locate}
          >
            {t("tryAgain")}
          </button>.

        </div>
      )}

      {error && (
        <div className="alert alert-error">

          {error}{" "}

          <button
            className="link-btn"
            onClick={() =>
              geo.coords && load(geo.coords, radius)
            }
            disabled={loading}
          >
            {t("retry")}
          </button>

        </div>
      )}

      {data && mapCenter && (
        <>

          <div className="chips">

            <button
              className={
                filter === "all" ? "chip active" : "chip"
              }
              onClick={() => setFilter("all")}
            >
              {t("allServices")} ({services.length})
            </button>

            {SERVICE_LIST.map((service) => (
              <button
                key={service.key}
                className={
                  filter === service.key ? "chip active" : "chip"
                }
                style={
                  filter === service.key
                    ? {
                        background: service.color,
                        borderColor: service.color,
                      }
                    : undefined
                }
                onClick={() => setFilter(service.key)}
              >
                <service.Icon size={14} />
                {t(serviceLabelKeys[service.key], service.label)}{" "}
                ({counts(service.key)})
              </button>
            ))}

          </div>

          {shown.length === 0 ? (

            <div className="empty">
              <p>
                {t("noServicesFound", {
                  type:
                    filter === "all"
                      ? t("services")
                      : t(
                          serviceLabelKeys[filter],
                          SERVICE_TYPES[filter]?.label?.toLowerCase() || ""
                        ),
                  radius: (data.radius || radius) / 1000,
                })}
              </p>
            </div>

          ) : (

            <div className="nearby-grid">

              <ul className="service-list">

                {shown.map((s) => {

                  const serviceType = SERVICE_TYPES[s.type];

                  if (!serviceType) return null;

                  return (

                    <li
                      key={s.id}
                      className={
                        selected === s.id ? "selected" : ""
                      }
                      style={{ borderLeftColor: serviceType.color }}
                    >

                      <button
                        className="service-main"
                        onClick={() => setSelected(s.id)}
                      >

                        <span
                          className="service-icon"
                          style={{ background: serviceType.color }}
                        >
                          <serviceType.Icon size={16} />
                        </span>

                        <span>

                          <strong>
                            {s.name ||
                              t(
                                serviceSingleKeys[s.type],
                                serviceType.single
                              )}
                          </strong>

                          <small>
                            {t(
                              serviceSingleKeys[s.type],
                              serviceType.single
                            )}{" "}
                            · {Number(s.distance).toFixed(1)}{" "}
                            {t("kmAway")}
                          </small>

                        </span>

                      </button>

                      {s.address ? (

                        <p className="service-line">
                          <MapPin size={14} />
                          {s.address}
                        </p>

                      ) : (

                        <p className="service-line muted">
                          <MapPin size={14} />
                          {t("addressNotListed")}
                        </p>

                      )}

                      {s.tel ? (

                        <p className="service-line">
                          <Phone size={14} />
                          <a
                            href={`tel:${s.tel}`}
                            className="tel-link"
                          >
                            {s.phone}
                          </a>
                        </p>

                      ) : (

                        <p className="service-line muted">
                          <PhoneOff size={14} />
                          {t("phoneUnavailable")}
                        </p>

                      )}

                      <div className="service-actions">

                        {s.tel && (
                          <a
                            className="btn btn-ghost btn-sm"
                            href={`tel:${s.tel}`}
                          >
                            <Phone size={14} />
                            {t("call")}
                          </a>
                        )}

                        <a
                          className="btn btn-ghost btn-sm"
                          target="_blank"
                          rel="noreferrer"
                          href={`https://www.google.com/maps/dir/?api=1&origin=${mapCenter.latitude},${mapCenter.longitude}&destination=${s.lat},${s.lon}&travelmode=driving`}
                        >
                          <Navigation size={14} />
                          {t("googleMapsDirections")}
                        </a>

                      </div>

                    </li>

                  );

                })}

              </ul>

              <NearbyMap
                user={mapCenter}
                items={shown}
                selectedId={selected}
                onSelect={setSelected}
                height={420}
              />

            </div>

          )}

        </>
      )}

    </section>
  );
}