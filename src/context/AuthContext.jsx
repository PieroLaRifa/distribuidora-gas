import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  SESSION_EXPIRED_EVENT,
  authApi,
  clearToken,
  getToken,
  saveToken,
  tokenRemainingMs,
} from "../services/api.js";

const AuthContext = createContext(null);
const SESSION_KEY = "distribuidora_gas_session";
// Se renueva el token cuando le queda menos de este tiempo de vida.
const REFRESH_MARGIN_MS = 5 * 60 * 1000;

function readSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
    // Si el token ya venció al recargar la página, no se restaura la sesión.
    if (session && tokenRemainingMs(getToken()) <= 0) {
      localStorage.removeItem(SESSION_KEY);
      clearToken();
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

function normalizeUser(data) {
  return {
    id: data.id,
    nombre: data.nombre,
    email: data.email,
    rol: String(data.rol || "cliente").toLowerCase(),
    telefono: data.telefono || "",
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession);
  const [sessionExpired, setSessionExpired] = useState(false);

  const saveSession = useCallback((data, previous = {}) => {
    const safeUser = normalizeUser({ ...previous, ...data });
    saveToken(data.token);
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    setUser(safeUser);
    return safeUser;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
    clearToken();
  }, []);

  const login = useCallback(
    async (email, password) => {
      try {
        const response = await authApi.login(email.trim().toLowerCase(), password);
        const authenticatedUser = saveSession(response);
        setSessionExpired(false);
        return { ok: true, user: authenticatedUser };
      } catch (error) {
        return { ok: false, error: error.message };
      }
    },
    [saveSession]
  );

  const register = useCallback(
    async (data) => {
      try {
        await authApi.register({
          nombre: data.nombre.trim(),
          email: data.email.trim().toLowerCase(),
          telefono: data.telefono.trim(),
          password: data.password,
        });

        return await login(data.email, data.password);
      } catch (error) {
        return { ok: false, error: error.message };
      }
    },
    [login]
  );

  // Cierra la sesión cuando el backend responde 401 a una petición con token.
  useEffect(() => {
    const handleExpired = () => {
      if (!getToken()) return;
      logout();
      setSessionExpired(true);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired);
  }, [logout]);

  // Renueva el token JWT antes de que expire mientras el usuario siga activo.
  useEffect(() => {
    if (!user) return undefined;

    const remaining = tokenRemainingMs(getToken());
    if (remaining <= 0) return undefined;

    const timer = setTimeout(async () => {
      try {
        const response = await authApi.refresh();
        saveSession(response, user);
      } catch {
        logout();
        setSessionExpired(true);
      }
    }, Math.max(0, remaining - REFRESH_MARGIN_MS));

    return () => clearTimeout(timer);
  }, [user, saveSession, logout]);

  const isAdmin = user?.rol === "admin";

  const value = useMemo(
    () => ({
      user,
      isAdmin,
      login,
      register,
      logout,
      sessionExpired,
      dismissSessionExpired: () => setSessionExpired(false),
    }),
    [user, isAdmin, login, register, logout, sessionExpired]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
}
