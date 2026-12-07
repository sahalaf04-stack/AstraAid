const BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export const photoUrl = (path) =>
  path
    ? path.startsWith("http")
      ? path
      : BASE + path
    : null;

// =====================================================
// TOKEN STORAGE
// =====================================================

const TOKEN_KEY = {
  user: "erescue_token_user",
  admin: "erescue_token_admin",
  responder: "erescue_token_responder",
};

// Migrate older sessions.
(() => {
  const oldToken = localStorage.getItem("erescue_token");
  const oldRole = localStorage.getItem("erescue_role");

  if (oldToken && TOKEN_KEY[oldRole]) {
    localStorage.setItem(TOKEN_KEY[oldRole], oldToken);
  }

  localStorage.removeItem("erescue_token");
  localStorage.removeItem("erescue_role");
})();

// =====================================================
// STORAGE
// =====================================================

export const storage = {
  token(role) {
    return TOKEN_KEY[role]
      ? localStorage.getItem(TOKEN_KEY[role])
      : null;
  },

  save(token, role) {
    if (!TOKEN_KEY[role]) return;
    localStorage.setItem(TOKEN_KEY[role], token);
  },

  clear(role) {
    if (!TOKEN_KEY[role]) return;

    localStorage.removeItem(TOKEN_KEY[role]);

    if (role === "admin") {
      localStorage.removeItem("erescue_admin");
    }

    if (role === "responder") {
      localStorage.removeItem("erescue_responder");
    }

    if (role === "user") {
      localStorage.removeItem("erescue_user");

      Object.keys(localStorage)
        .filter((key) => key.startsWith("erescue_cache_"))
        .forEach((key) => localStorage.removeItem(key));
    }
  },
};

// =====================================================
// ROLE DETECTION
// =====================================================

const roleFor = (path) => {
  if (path.startsWith("/api/admin/")) return "admin";

  if (path.startsWith("/api/responders/")) return "responder";

  return "user";
};

// =====================================================
// ERROR HANDLING
// =====================================================

function errorMessage(data, status) {
  if (!data) {
    return `Request failed (${status})`;
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  if (Array.isArray(data.detail)) {
    return data.detail
      .map((item) =>
        (item.msg || "Invalid input").replace(/^Value error, /, "")
      )
      .join(". ");
  }

  if (data.message) {
    return data.message;
  }

  return `Request failed (${status})`;
}

// =====================================================
// GENERAL API REQUEST
// =====================================================

async function request(
  path,
  {
    method = "GET",
    json,
    form,
    auth = true,
  } = {}
) {
  const headers = {};
  let body;

  const role = roleFor(path);
  const token = storage.token(role);

  if (auth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  }

  if (form) {
    body = form;
  }

  let res;

  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body,
    });
  } catch (error) {
    console.error("ASTRAAID NETWORK ERROR", {
      baseURL: BASE,
      endpoint: path,
      method,
      error: error.message,
    });

    const err = new Error(
      `Cannot connect to backend at ${BASE}. Check whether the server is running and the API URL is correct.`
    );

    err.network = true;
    err.cause = error;

    throw err;
  }

  let data = null;

  const contentType = res.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  } else {
    try {
      const text = await res.text();
      data = text ? { message: text } : null;
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    if (res.status === 401 && auth) {
      window.dispatchEvent(
        new CustomEvent("erescue:unauthorized", {
          detail: {
            role,
            message: errorMessage(data, 401),
          },
        })
      );
    }

    const err = new Error(errorMessage(data, res.status));

    err.status = res.status;
    err.response = data;

    console.error("ASTRAAID API ERROR", {
      endpoint: path,
      method,
      status: res.status,
      response: data,
    });

    throw err;
  }

  return data;
}

// =====================================================
// ADMIN VOICE RECORDING
// =====================================================

async function fetchAdminVoiceRecording(emergencyId) {
  const path =
    `/api/admin/emergencies/${encodeURIComponent(emergencyId)}/voice-recording`;

  const token = storage.token("admin");

  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;

  try {
    res = await fetch(BASE + path, {
      method: "GET",
      headers,
    });
  } catch (error) {
    console.error("VOICE RECORDING NETWORK ERROR:", error);

    const err = new Error(
      `Cannot connect to backend at ${BASE}`
    );

    err.network = true;
    throw err;
  }

  if (!res.ok) {
    let data = null;

    try {
      data = await res.json();
    } catch {
      // Empty response.
    }

    if (res.status === 401) {
      window.dispatchEvent(
        new CustomEvent("erescue:unauthorized", {
          detail: {
            role: "admin",
            message: errorMessage(data, 401),
          },
        })
      );
    }

    const err = new Error(errorMessage(data, res.status));
    err.status = res.status;

    throw err;
  }

  return res.blob();
}

// =====================================================
// API METHODS
// =====================================================

export const api = {

  // ===================================================
  // AUTHENTICATION
  // ===================================================

  register: (form) =>
    request("/api/auth/register", {
      method: "POST",
      form,
      auth: false,
    }),

  login: (email, password) =>
    request("/api/auth/login", {
      method: "POST",
      json: { email, password },
      auth: false,
    }),

  adminLogin: (email, password) =>
    request("/api/admin/login", {
      method: "POST",
      json: { email, password },
      auth: false,
    }),

  responderLogin: (email, password) =>
    request("/api/responder/login", {
      method: "POST",
      json: { email, password },
      auth: false,
    }),

  me: () =>
    request("/api/auth/me"),

  // ===================================================
  // USER PROFILE
  // ===================================================

  getProfile: () =>
    request("/api/user/profile"),

  updateProfile: (data) =>
    request("/api/user/profile", {
      method: "PUT",
      json: data,
    }),
  updateProfilePhoto: (file) => {
    const form = new FormData();
    form.append("profile_photo", file);

    return request("/api/user/profile/photo", {
      method: "POST",
      form,
    });
  },
  // ===================================================
  // USER EMERGENCIES
  // ===================================================

  myEmergencies: () =>
    request("/api/emergencies/my"),

  sendSos: (slug, payload) =>
    request(`/api/emergencies/sos/${slug}`, {
      method: "POST",
      json: payload,
    }),

  uploadVoiceRecording: (emergencyId, blob) => {
    const form = new FormData();

    const extension = blob.type.includes("ogg")
      ? "ogg"
      : blob.type.includes("mp4")
      ? "mp4"
      : blob.type.includes("mpeg")
      ? "mp3"
      : blob.type.includes("wav")
      ? "wav"
      : "webm";

    form.append(
      "file",
      blob,
      `voice-sos-${emergencyId}.${extension}`
    );

    return request(
      `/api/emergencies/${encodeURIComponent(emergencyId)}/voice-recording`,
      {
        method: "POST",
        form,
      }
    );
  },

  // ===================================================
  // ADMIN EMERGENCY MANAGEMENT
  // ===================================================

  adminEmergencies: (params = {}) => {
    const q = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        q.set(key, value);
      }
    });

    const search = q.toString();

    return request(
      `/api/admin/emergencies${search ? "?" + search : ""}`
    );
  },

  adminEmergency: (id) =>
    request(`/api/admin/emergencies/${encodeURIComponent(id)}`),

  adminUpdateStatus: (id, status) =>
    request(`/api/admin/emergencies/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      json: { status },
    }),

  adminStats: () =>
    request("/api/admin/emergency-statistics"),

  adminMarkSeen: (id) =>
    request(`/api/admin/emergencies/${encodeURIComponent(id)}/seen`, {
      method: "POST",
    }),

  adminMarkAllSeen: () =>
    request("/api/admin/emergencies/seen-all", {
      method: "POST",
    }),

  adminRespond: (id, action) =>
    request(`/api/admin/emergencies/${encodeURIComponent(id)}/respond`, {
      method: "POST",
      json: { action },
    }),

  adminVoiceRecording: (id) =>
    fetchAdminVoiceRecording(id),

  // ===================================================
  // NOTIFICATIONS
  // ===================================================

  myNotifications: () =>
    request("/api/notifications/my"),

  markNotificationRead: (id) =>
    request(`/api/notifications/${encodeURIComponent(id)}/read`, {
      method: "POST",
    }),

  // ===================================================
  // ADMIN USERS
  // ===================================================

  adminUsers: () =>
    request("/api/admin/users"),

  adminUser: (id) =>
    request(`/api/admin/users/${encodeURIComponent(id)}`),

  // ===================================================
  // SMART DISPATCH - ADMIN
  // ===================================================

  adminCreateResponder: (data) =>
    request("/api/admin/responders", {
      method: "POST",
      json: data,
    }),

  adminResponders: () =>
    request("/api/admin/responders"),

  adminDispatchRecommendations: (emergencyId) =>
    request(
      `/api/admin/dispatch/recommendations/${encodeURIComponent(emergencyId)}`
    ),

  adminAssignResponder: (emergencyId, responderId) =>
    request(
      `/api/admin/dispatch/assign/${encodeURIComponent(emergencyId)}`,
      {
        method: "POST",
        json: {
          responder_id: responderId,
        },
      }
    ),

  adminEmergencyTracking: (emergencyId) =>
    request(
      `/api/admin/emergencies/${encodeURIComponent(emergencyId)}/tracking`
    ),

  // ===================================================
  // RESPONDER DASHBOARD
  // ===================================================

  responderMe: () =>
    request("/api/responders/me"),

  responderAssignments: () =>
    request("/api/responders/assignments"),

  responderAvailability: (available) =>
    request("/api/responders/availability", {
      method: "PATCH",
      json: { available },
    }),

  responderAssignmentDecision: (emergencyId, decision) =>
    request(
      `/api/responders/assignments/${encodeURIComponent(emergencyId)}/decision`,
      {
        method: "PATCH",
        json: { decision },
      }
    ),

  responderUpdateCurrentLocation: (latitude, longitude) =>
    request("/api/responders/location", {
      method: "POST",
      json: {
        latitude,
        longitude,
      },
    }),

  responderUpdateLocation: (emergencyId, latitude, longitude) =>
    request(
      `/api/responders/assignments/${encodeURIComponent(emergencyId)}/location`,
      {
        method: "POST",
        json: {
          latitude,
          longitude,
        },
      }
    ),
};