import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  getStoredSession,
  registerUnauthorizedHandler,
  setStoredSession,
} from '../api/client';
import { authApi } from '../api/recursos';
import { hasEffectiveRole } from '../router/routes';
import type { AuthUser, RolUsuario } from '../types/api';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (correo: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  hasRole: (rol: RolUsuario) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
  onSessionExpired,
}: {
  children: ReactNode;
  onSessionExpired?: () => void;
}) {
  const [user, setUser] = useState<AuthUser | null>(
    () => getStoredSession()?.usuario ?? null,
  );
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setStoredSession(null);
      setUser(null);
      onSessionExpired?.();
    });

    const session = getStoredSession();
    if (!session?.access_token) {
      setLoading(false);
      return;
    }

    authApi
      .me()
      .then((freshUser) => {
        setUser(freshUser);
        setStoredSession({ ...session, usuario: freshUser });
      })
      .catch(() => {
        setStoredSession(null);
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [onSessionExpired]);

  const login = useCallback(async (correo: string, password: string) => {
    const res = await authApi.login(correo, password);
    setStoredSession({
      access_token: res.access_token,
      refresh_token: res.refresh_token,
      usuario: res.usuario,
    });
    setUser(res.usuario);
    return res.usuario;
  }, []);

  const logout = useCallback(async () => {
    const session = getStoredSession();
    if (session?.refresh_token) {
      try {
        await authApi.logout(session.refresh_token);
      } catch {
        // Ignorar errores de red al cerrar sesión local
      }
    }
    setStoredSession(null);
    setUser(null);
  }, []);

  const hasRole = useCallback(
    (rol: RolUsuario) => hasEffectiveRole(user?.rol, rol),
    [user?.rol],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
