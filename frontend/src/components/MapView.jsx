import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPinOff } from "lucide-react";
import { CATEGORIES } from "../constants.js";

// OpenStreetMap map with one coloured marker. Shows a clear message when there are no coordinates.
export default function MapView({ latitude, longitude, category, height = 260 }) {
  const el = useRef(null);
  const map = useRef(null);
  const marker = useRef(null);
  const has = typeof latitude === "number" && typeof longitude === "number";

  useEffect(() => {
    if (!has || !el.current) return undefined;
    const color = CATEGORIES[category]?.color || "#C8102E";
    const icon = L.divIcon({
      className: "pin-wrap",
      html: `<span class="pin" style="background:${color}"></span>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });
    if (!map.current) {
      map.current = L.map(el.current, { scrollWheelZoom: false }).setView([latitude, longitude], 16);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map.current);
      marker.current = L.marker([latitude, longitude], { icon }).addTo(map.current);
    } else {
      map.current.setView([latitude, longitude], map.current.getZoom());
      marker.current.setLatLng([latitude, longitude]).setIcon(icon);
    }
    setTimeout(() => map.current && map.current.invalidateSize(), 50);
  }, [latitude, longitude, category, has]);

  useEffect(() => () => { if (map.current) { map.current.remove(); map.current = null; } }, []);

  if (!has) {
    return (
      <div className="map-empty" style={{ height }}>
        <MapPinOff size={22} />
        <strong>Location unavailable</strong>
        <span>The user did not share GPS coordinates with this alert.</span>
      </div>
    );
  }
  return <div ref={el} className="map" style={{ height }} />;
}
