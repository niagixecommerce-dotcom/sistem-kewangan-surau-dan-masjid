import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, detectStorageMode, getToken, setToken } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [storageMode, setStorageMode] = useState('server');
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const mode = await detectStorageMode();
    setStorageMode(mode);
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const data = await api.get('/api/auth/me');
      setUser(data.user);
      setOrganization(data.organization);
    } catch {
      setToken('');
      setUser(null);
      setOrganization(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = async (email, password) => {
    const data = await api.post('/api/auth/login', { email, password });
    setToken(data.token);
    setUser(data.user);
    setOrganization(data.organization);
    return data;
  };

  const register = async (payload) => {
    const data = await api.post('/api/auth/register', payload);
    setToken(data.token);
    setUser(data.user);
    setOrganization(data.organization);
    return data;
  };

  const logout = () => {
    setToken('');
    setUser(null);
    setOrganization(null);
  };

  const updateOrganizationState = (nextOrg) => {
    setOrganization(nextOrg);
  };

  const canWrite = user?.role === 'admin' || user?.role === 'bendahari';
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        organization,
        storageMode,
        loading,
        canWrite,
        isAdmin,
        login,
        register,
        logout,
        refreshSession: loadSession,
        updateOrganizationState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
