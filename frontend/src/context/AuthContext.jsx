import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { api, storage } from "../services/api.js";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

const readJson = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  // Independent sessions for all three roles.
  const [hasUser, setHasUser] = useState(
    Boolean(storage.token("user"))
  );

  const [hasAdmin, setHasAdmin] = useState(
    Boolean(storage.token("admin"))
  );

  const [hasResponder, setHasResponder] = useState(
    Boolean(storage.token("responder"))
  );

  // Restore cached profiles.
  const [user, setUser] = useState(() =>
    storage.token("user")
      ? readJson("erescue_user")
      : null
  );

  const [admin, setAdmin] = useState(() =>
    storage.token("admin")
      ? readJson("erescue_admin")
      : null
  );

  const [responder, setResponder] = useState(() =>
    storage.token("responder")
      ? readJson("erescue_responder")
      : null
  );

  const [loading, setLoading] = useState(
    hasUser && !user
  );

  const [notice, setNotice] = useState("");

  // Persist cached profiles.
  useEffect(() => {
    if (user) {
      localStorage.setItem(
        "erescue_user",
        JSON.stringify(user)
      );
    }
  }, [user]);

  useEffect(() => {
    if (admin) {
      localStorage.setItem(
        "erescue_admin",
        JSON.stringify(admin)
      );
    }
  }, [admin]);

  useEffect(() => {
    if (responder) {
      localStorage.setItem(
        "erescue_responder",
        JSON.stringify(responder)
      );
    }
  }, [responder]);

  // Logout only the requested role.
  const logout = useCallback((role = "user", message = "") => {
    storage.clear(role);

    if (role === "admin") {
      setHasAdmin(false);
      setAdmin(null);
    } else if (role === "responder") {
      setHasResponder(false);
      setResponder(null);
    } else {
      setHasUser(false);
      setUser(null);
    }

    setNotice(message);
  }, []);

  // Restore user session.
  useEffect(() => {
    if (!storage.token("user")) {
      setLoading(false);
      return;
    }

    api
      .me()
      .then(setUser)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Restore responder session.
  useEffect(() => {
    if (!storage.token("responder")) return;

    api
      .responderMe()
      .then(setResponder)
      .catch(() => {});
  }, []);

  // Handle unauthorized responses independently.
  useEffect(() => {
    const handler = (e) => {
      logout(
        e.detail?.role || "user",
        e.detail?.message || "Please log in again."
      );
    };

    window.addEventListener(
      "erescue:unauthorized",
      handler
    );

    return () => {
      window.removeEventListener(
        "erescue:unauthorized",
        handler
      );
    };
  }, [logout]);

  // User login.
  const loginUser = async (email, password) => {
    const data = await api.login(email, password);

    storage.save(data.access_token, "user");

    setUser(data.user);
    setHasUser(true);
    setNotice("");
  };

  // Admin login.
  const loginAdmin = async (email, password) => {
    const data = await api.adminLogin(email, password);

    storage.save(data.access_token, "admin");

    localStorage.setItem(
      "erescue_admin",
      JSON.stringify(data.admin)
    );

    setAdmin(data.admin);
    setHasAdmin(true);
    setNotice("");
  };

  // Responder login.
  const loginResponder = async (email, password) => {
    const data = await api.responderLogin(email, password);

    storage.save(data.access_token, "responder");

    const profile = data.responder || data.user || data;

    setResponder(profile);
    setHasResponder(true);
    setNotice("");
  };

  return (
    <AuthContext.Provider
      value={{
        hasUser,
        hasAdmin,
        hasResponder,

        user,
        setUser,

        admin,
        setAdmin,

        responder,
        setResponder,

        loading,
        notice,
        setNotice,

        loginUser,
        loginAdmin,
        loginResponder,

        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}