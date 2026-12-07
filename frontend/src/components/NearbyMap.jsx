import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { renderToStaticMarkup } from "react-dom/server";

import {
  Hospital,
  ShieldCheck,
  Flame,
  Ambulance,
  Stethoscope,
  Pill,
  MapPin,
} from "lucide-react";

const DEFAULT_SERVICE = {
  color: "#64748b",
  single: "Emergency Service",
  Icon: MapPin,
};

const SERVICE_CONFIG = {
  hospital: {
    color: "#dc2626",
    single: "Hospital",
    Icon: Hospital,
  },

  police: {
    color: "#2563eb",
    single: "Police Station",
    Icon: ShieldCheck,
  },

  fire_station: {
    color: "#ea580c",
    single: "Fire Station",
    Icon: Flame,
  },

  ambulance: {
    color: "#16a34a",
    single: "Ambulance Station",
    Icon: Ambulance,
  },

  clinic: {
    color: "#ea580c",
    single: "Clinic",
    Icon: Stethoscope,
  },

  healthcare: {
    color: "#ea580c",
    single: "Healthcare Centre",
    Icon: Stethoscope,
  },

  medical_centre: {
    color: "#ea580c",
    single: "Medical Centre",
    Icon: Stethoscope,
  },

  pharmacy: {
    color: "#9333ea",
    single: "Pharmacy",
    Icon: Pill,
  },

  other: DEFAULT_SERVICE,
};

function createServiceIcon(config, selected = false) {
  const Icon = config.Icon || MapPin;

  const svg = renderToStaticMarkup(
    <Icon
      size={23}
      strokeWidth={2.5}
      color="#ffffff"
    />
  );

  return L.divIcon({
    className: "astra-map-marker-container",

    html: `
      <div
        class="astra-map-marker ${selected ? "selected" : ""}"
        style="--marker-color: ${config.color}"
      >
        ${svg}
      </div>
    `,

    iconSize: [46, 54],
    iconAnchor: [23, 48],
    popupAnchor: [0, -45],
  });
}

function createUserIcon() {
  return L.divIcon({
    className: "astra-user-marker-container",

    html: `
      <div class="astra-user-marker">
        <span></span>
      </div>
    `,

    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

export default function NearbyMap({
  user,
  items = [],
  selectedId,
  onSelect,
  height = 340,
}) {
  const el = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const markers = useRef({});

  // Initialize map
  useEffect(() => {
    if (!el.current) return;

    const latitude = Number(user?.latitude);
    const longitude = Number(user?.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude)
    ) {
      return;
    }

    map.current = L.map(el.current, {
      scrollWheelZoom: false,
    }).setView([latitude, longitude], 14);

    L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }
    ).addTo(map.current);

    layer.current = L.layerGroup().addTo(map.current);

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
        layer.current = null;
      }
    };
  }, []);

  // Update markers
  useEffect(() => {
    if (!map.current || !layer.current) return;

    const latitude = Number(user?.latitude);
    const longitude = Number(user?.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude)
    ) {
      return;
    }

    layer.current.clearLayers();
    markers.current = {};

    const bounds = [[latitude, longitude]];

    // User location
    const me = L.marker([latitude, longitude], {
      icon: createUserIcon(),
      zIndexOffset: 1000,
    }).addTo(layer.current);

    me.bindTooltip("You are here");

    // Emergency service markers
    (Array.isArray(items) ? items : []).forEach((s) => {
      const lat = Number(s.latitude ?? s.lat);
      const lon = Number(s.longitude ?? s.lon);

      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lon)
      ) {
        return;
      }

      const type = String(
        s.type || s.category || "other"
      ).toLowerCase();

      const config =
        SERVICE_CONFIG[type] || DEFAULT_SERVICE;

      const distance = Number(
        s.distance_km ?? s.distance
      );

      const distanceText = Number.isFinite(distance)
        ? `${distance.toFixed(1)} km away`
        : "Distance unavailable";

      const serviceId = String(
        s.id ?? `${lat}_${lon}`
      );

      const marker = L.marker([lat, lon], {
        icon: createServiceIcon(
          config,
          String(selectedId) === serviceId
        ),
      });

      // Popup
      const box = document.createElement("div");
      box.className = "astra-map-popup";

      const title = document.createElement("strong");
      title.textContent = s.name || config.single;

      const sub = document.createElement("div");
      sub.textContent = `${config.single} · ${distanceText}`;

      const address = document.createElement("div");
      address.textContent =
        s.address || "Address not available";

      const phone = document.createElement("div");
      phone.textContent =
        s.phone || "Phone number not available";

      box.append(title, sub, address, phone);

      marker.bindPopup(box);

      marker.on("click", () => {
        if (onSelect) {
          onSelect(s.id);
        }
      });

      marker.addTo(layer.current);

      markers.current[serviceId] = marker;

      if (s.id !== undefined && s.id !== null) {
        markers.current[String(s.id)] = marker;
      }

      bounds.push([lat, lon]);
    });

    // Fit all markers into the map
    if (bounds.length > 1) {
      map.current.fitBounds(bounds, {
        padding: [40, 40],
        maxZoom: 15,
      });
    } else {
      map.current.setView([latitude, longitude], 14);
    }

    setTimeout(() => {
      if (map.current) {
        map.current.invalidateSize();
      }
    }, 50);
  }, [
    items,
    user?.latitude,
    user?.longitude,
    onSelect,
    selectedId,
  ]);

  // Focus selected service
  useEffect(() => {
    if (!map.current || selectedId == null) return;

    const marker = markers.current[String(selectedId)];

    if (marker) {
      map.current.panTo(marker.getLatLng());
      marker.openPopup();
    }
  }, [selectedId]);

  return (
    <div
      ref={el}
      className="map astra-nearby-map"
      style={{ height }}
    />
  );
}