import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  apiRequest,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
  getStoredToken,
} from '../api';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(() => readStoredUser());
  const [authLoading, setAuthLoading] = useState(() => Boolean(getStoredToken()));

  const persistSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    try {
      if (nextToken && nextUser) {
        localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  // Re-validate stored token with the server on app load
  useEffect(() => {
    const storedToken = getStoredToken();
    if (!storedToken) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    apiRequest('/auth/me.php')
      .then((data) => {
        if (!active) return;
        if (data?.user) {
          persistSession(storedToken, data.user);
        } else {
          persistSession('', null);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401 || err.status === 403) {
          persistSession('', null);
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, [persistSession]);

  const login = useCallback(
    async (email, password) => {
      const data = await apiRequest('/auth/login.php', {
        method: 'POST',
        auth: false,
        body: { email, password },
      });
      persistSession(data.token, data.user);
      return data.user;
    },
    [persistSession]
  );

  const register = useCallback(
    async (name, email, password) => {
      const data = await apiRequest('/auth/register.php', {
        method: 'POST',
        auth: false,
        body: { name, email, password },
      });
      persistSession(data.token, data.user);
      return data.user;
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await apiRequest('/auth/logout.php', { method: 'POST' });
      }
    } catch {
      // Clear local session even if server request fails
    } finally {
      persistSession('', null);
    }
  }, [persistSession]);

  const value = useMemo(
    () => ({
      user,
      token,
      authLoading,
      isAuthenticated: Boolean(user && token),
      isAdmin: Boolean(user && token && user.role === 'admin'),
      login,
      register,
      logout,
    }),
    [user, token, authLoading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
