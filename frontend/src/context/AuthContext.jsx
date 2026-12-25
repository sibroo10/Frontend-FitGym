import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginRequest, logoutRequest, meRequest, registerRequest } from '../api/auth';
import { setUnauthorizedHandler, TOKEN_KEY } from '../api/client';

const AuthContext = createContext(null);

export function getHomePathByRole(role) {
  return role === 'admin' ? '/admin/dashboard' : '/member/dashboard';
}

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => window.localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(() => Boolean(window.localStorage.getItem(TOKEN_KEY)));

  const clearSession = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // Daftarkan handler 401 global agar SPA berpindah ke /login tanpa reload penuh
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession();
      if (window.location.pathname !== '/login') {
        navigate('/login', { replace: true });
      }
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession, navigate]);

  // Pulihkan sesi user saat halaman direfresh lewat GET /api/me
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const savedToken = window.localStorage.getItem(TOKEN_KEY);
      if (!savedToken) {
        if (active) setLoading(false);
        return;
      }

      try {
        const res = await meRequest();
        if (active) {
          setToken(savedToken);
          setUser(res.data || null);
        }
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const res = await loginRequest(credentials);
    const nextToken = res.data?.token;
    const nextUser = res.data?.user;

    if (nextToken) {
      window.localStorage.setItem(TOKEN_KEY, nextToken);
      setToken(nextToken);
    }
    setUser(nextUser || null);
    return res;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await registerRequest(payload);
    const nextToken = res.data?.token;
    const nextUser = res.data?.user;

    if (nextToken) {
      window.localStorage.setItem(TOKEN_KEY, nextToken);
      setToken(nextToken);
    }
    setUser(nextUser || null);
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // Tetap hapus sesi lokal meski token sudah kedaluwarsa di server
    } finally {
      clearSession();
      navigate('/login', { replace: true });
    }
  }, [clearSession, navigate]);

  const refreshUser = useCallback(async () => {
    const res = await meRequest();
    setUser(res.data || null);
    return res.data || null;
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === 'admin',
    isMember: user?.role === 'member',
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }
  return context;
}
