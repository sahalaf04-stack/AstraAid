
import {
  HeartPulse,
  Flame,
  CarFront,
  ShieldAlert,
  Ambulance,
  Hospital,
  Stethoscope,
  Pill,
} from "lucide-react";

export const EMERGENCY_NUMBER = "112";

// Emergency SOS categories
export const CATEGORIES = {
  MEDICAL: {
    key: "MEDICAL",
    slug: "medical",
    label: "Medical SOS",
    short: "Medical",
    color: "#059669",
    soft: "#D1FAE5",
    Icon: HeartPulse,
    description: "For medical emergencies requiring immediate assistance.",
  },

  FIRE: {
    key: "FIRE",
    slug: "fire",
    label: "Fire SOS",
    short: "Fire",
    color: "#EA580C",
    soft: "#FFEDD5",
    Icon: Flame,
    description: "For fire accidents and fire-related emergencies.",
  },

  ACCIDENT: {
    key: "ACCIDENT",
    slug: "accident",
    label: "Accident SOS",
    short: "Accident",
    color: "#B7791F",
    soft: "#FEF3C7",
    Icon: CarFront,
    description: "For road accidents and other accident-related emergencies.",
  },

  POLICE: {
    key: "POLICE",
    slug: "police",
    label: "Police SOS",
    short: "Police",
    color: "#2563EB",
    soft: "#DBEAFE",
    Icon: ShieldAlert,
    description: "For security threats, theft, violence, or other situations requiring police assistance.",
  },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);

export const STATUSES = [
  "NEW",
  "ACKNOWLEDGED",
  "DISPATCHED",
  "RESOLVED",
  "CANCELLED",
];

export const STATUS_LABEL = {
  NEW: "New",
  ACKNOWLEDGED: "Acknowledged",
  DISPATCHED: "Dispatched",
  RESOLVED: "Resolved",
  CANCELLED: "Cancelled",
};

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export function formatDate(iso) {
  if (!iso) return "-";

  return new Date(iso).toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Nearby emergency services
// Categories match the types returned by the Overpass API.

export const SERVICE_TYPES = {
  hospital: {
    key: "hospital",
    label: "Hospitals",
    single: "Hospital",
    color: "#059669",
    Icon: Hospital,
  },

  police: {
    key: "police",
    label: "Police stations",
    single: "Police station",
    color: "#2563EB",
    Icon: ShieldAlert,
  },

  fire_station: {
    key: "fire_station",
    label: "Fire stations",
    single: "Fire station",
    color: "#EA580C",
    Icon: Flame,
  },

  ambulance: {
    key: "ambulance",
    label: "Ambulance services",
    single: "Ambulance service",
    color: "#7C3AED",
    Icon: Ambulance,
  },

  medical_centre: {
    key: "medical_centre",
    label: "Medical centres",
    single: "Medical centre",
    color: "#0891B2",
    Icon: Stethoscope,
  },

  // NEW: Nearby pharmacies
  pharmacy: {
    key: "pharmacy",
    label: "Pharmacies",
    single: "Pharmacy",
    color: "#DB2777",
    Icon: Pill,
  },
};

export const SERVICE_LIST = Object.values(SERVICE_TYPES);

// Emergency titles
export const EMERGENCY_TITLE = {
  MEDICAL: "MEDICAL EMERGENCY",
  FIRE: "FIRE EMERGENCY",
  ACCIDENT: "ROAD ACCIDENT",
  POLICE: "POLICE ASSISTANCE NEEDED",
};

// Admin response labels
export function responseLabel(status) {
  if (status === "NEW") return "Pending";

  if (
    status === "ACKNOWLEDGED" ||
    status === "DISPATCHED"
  ) {
    return "Responded";
  }

  if (status === "RESOLVED") return "Resolved";

  return "Cancelled";
}
