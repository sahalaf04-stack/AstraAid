
// Nearby Emergency Services - AstraAid
// Uses OpenStreetMap Overpass API with fallback servers,
// caching, timeout handling and duplicate request prevention.

const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];

const CACHE_DURATION = 5 * 60 * 1000;
const STALE_CACHE_DURATION = 30 * 60 * 1000;
const REQUEST_TIMEOUT = 12000;

const cache = new Map();
const pendingRequests = new Map();

export function distanceKm(lat1, lon1, lat2, lon2) {
  const rad = (d) => (d * Math.PI) / 180;

  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) *
      Math.cos(rad(lat2)) *
      Math.sin(rad(lon2 - lon1) / 2) ** 2;

  return (
    6371 *
    2 *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

async function query(endpoint, body) {
  const controller = new AbortController();

  const timer = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT
  );

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: "data=" + encodeURIComponent(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const text = await response.text();

    try {
      return JSON.parse(text);
    } catch {
      throw new Error("Invalid JSON response");
    }
  } finally {
    clearTimeout(timer);
  }
}

// Identify emergency service categories.
function classify(t) {
  if (t.amenity === "hospital") return "hospital";

  if (t.amenity === "police") return "police";

  if (t.amenity === "fire_station") return "fire_station";

  if (
    t.emergency === "ambulance_station" ||
    t.amenity === "ambulance_station"
  ) {
    return "ambulance";
  }

  if (
    t.amenity === "pharmacy" ||
    t.healthcare === "pharmacy"
  ) {
    return "pharmacy";
  }

  if (
    t.amenity === "clinic" ||
    t.healthcare === "centre"
  ) {
    return "medical_centre";
  }

  return null;
}

function readPhone(t) {
  const raw =
    t.phone ||
    t["contact:phone"] ||
    t["contact:mobile"] ||
    t.mobile ||
    t["phone:emergency"] ||
    null;

  if (!raw) {
    return { phone: null, tel: null };
  }

  const first = String(raw).split(/[;,]/)[0].trim();
  const tel = first.replace(/[^\d+]/g, "");

  return tel.length >= 3
    ? { phone: first, tel }
    : { phone: null, tel: null };
}

function readAddress(t) {
  if (t["addr:full"]) return t["addr:full"];

  const parts = [
    [t["addr:housenumber"], t["addr:street"]]
      .filter(Boolean)
      .join(" "),

    t["addr:suburb"] ||
      t["addr:place"] ||
      t["addr:neighbourhood"],

    t["addr:city"] ||
      t["addr:town"] ||
      t["addr:village"],

    t["addr:district"],
    t["addr:state"],
    t["addr:postcode"],
  ].filter(Boolean);

  return parts.length ? parts.join(", ") : null;
}

// Build Overpass query.
function buildQuery(lat, lon, radiusMeters) {
  const around = `(around:${radiusMeters},${lat},${lon})`;

  return `
    [out:json][timeout:15];
    (
      nwr["amenity"="hospital"]${around};
      nwr["amenity"="police"]${around};
      nwr["amenity"="fire_station"]${around};
      nwr["emergency"="ambulance_station"]${around};
      nwr["amenity"="ambulance_station"]${around};
      nwr["amenity"="clinic"]${around};
      nwr["healthcare"="centre"]${around};

      // Nearby pharmacies
      nwr["amenity"="pharmacy"]${around};
      nwr["healthcare"="pharmacy"]${around};
    );
    out center tags 150;
  `;
}

// Convert OpenStreetMap results into application data.
function processResults(data, lat, lon) {
  return (data.elements || [])
    .map((el) => {
      const elLat = el.lat ?? el.center?.lat;
      const elLon = el.lon ?? el.center?.lon;

      const tags = el.tags || {};
      const type = classify(tags);

      if (elLat == null || elLon == null || !type) {
        return null;
      }

      const { phone, tel } = readPhone(tags);

      return {
        id: `${el.type}-${el.id}`,
        type,
        name:
          tags.name ||
          tags["name:en"] ||
          (type === "pharmacy"
            ? "Unnamed pharmacy"
            : "Unnamed emergency service"),
        phone,
        tel,
        address: readAddress(tags),
        lat: elLat,
        lon: elLon,
        distance: distanceKm(
          lat,
          lon,
          elLat,
          elLon
        ),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.distance - b.distance);
}

async function fetchFromServers(lat, lon, radiusMeters) {
  const body = buildQuery(lat, lon, radiusMeters);
  const errors = [];

  for (const endpoint of ENDPOINTS) {
    const hostname = new URL(endpoint).hostname;

    try {
      console.log(`Trying emergency services server: ${hostname}`);

      const data = await query(endpoint, body);

      console.log(`Successfully connected to ${hostname}`);

      return processResults(data, lat, lon);
    } catch (error) {
      const reason =
        error.name === "AbortError"
          ? "Timed out"
          : error.message;

      console.warn(`${hostname} failed: ${reason}`);

      errors.push(`${hostname}: ${reason}`);
    }
  }

  throw new Error(
    `All emergency service servers failed. ${errors.join("; ")}`
  );
}

export async function fetchNearbyServices(
  lat,
  lon,
  radiusMeters = 3000
) {
  if (
    !Number.isFinite(Number(lat)) ||
    !Number.isFinite(Number(lon)) ||
    Math.abs(Number(lat)) > 90 ||
    Math.abs(Number(lon)) > 180
  ) {
    throw new Error("Invalid GPS coordinates.");
  }

  lat = Number(lat);
  lon = Number(lon);

  const key = `${lat.toFixed(4)}-${lon.toFixed(4)}-${radiusMeters}`;

  const now = Date.now();

  // Return fresh cached results.
  const cached = cache.get(key);

  if (cached && now - cached.time < CACHE_DURATION) {
    console.log("Using cached emergency services.");

    return cached.data;
  }

  // Prevent duplicate simultaneous requests.
  if (pendingRequests.has(key)) {
    return pendingRequests.get(key);
  }

  const request = (async () => {
    try {
      const results = await fetchFromServers(
        lat,
        lon,
        radiusMeters
      );

      cache.set(key, {
        data: results,
        time: Date.now(),
      });

      return results;
    } catch (error) {
      console.error("Nearby services lookup failed:", error);

      // Return older cached results if available.
      const previous = cache.get(key);

      if (
        previous &&
        Date.now() - previous.time < STALE_CACHE_DURATION
      ) {
        console.warn("Returning previously cached services.");

        return previous.data;
      }

      throw new Error(
        "Nearby emergency services are temporarily unavailable. Please check your internet connection or retry in a minute."
      );
    } finally {
      pendingRequests.delete(key);
    }
  })();

  pendingRequests.set(key, request);

  return request;
}
