import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi, UserProfile, LoginRequest, RegisterRequest } from '../api/authApi';

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('arbinik_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('arbinik_access_token'));
  const [loading, setLoading] = useState(true);

  const isAdmin = Boolean(
    user?.roles?.some((r) => r === 'ROLE_ADMIN' || r === 'ADMIN')
  );

  const refreshProfile = async () => {
    if (!localStorage.getItem('arbinik_access_token')) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await authApi.getProfile();
      setUser(profile);
      localStorage.setItem('arbinik_user', JSON.stringify(profile));
    } catch {
      // Token might be invalid or expired
      setUser(null);
      setToken(null);
      localStorage.removeItem('arbinik_access_token');
      localStorage.removeItem('arbinik_refresh_token');
      localStorage.removeItem('arbinik_user');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
  }, []);

  const login = async (data: LoginRequest) => {
    setLoading(true);
    try {
      const authData = await authApi.login(data);
      localStorage.setItem('arbinik_access_token', authData.accessToken);
      localStorage.setItem('arbinik_refresh_token', authData.refreshToken);
      localStorage.setItem('arbinik_user', JSON.stringify(authData.user));
      setToken(authData.accessToken);
      setUser(authData.user);
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterRequest) => {
    setLoading(true);
    try {
      const authData = await authApi.register(data);
      localStorage.setItem('arbinik_access_token', authData.accessToken);
      localStorage.setItem('arbinik_refresh_token', authData.refreshToken);
      localStorage.setItem('arbinik_user', JSON.stringify(authData.user));
      setToken(authData.accessToken);
      setUser(authData.user);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network errors on logout
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('arbinik_access_token');
      localStorage.removeItem('arbinik_refresh_token');
      localStorage.removeItem('arbinik_user');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isAdmin,
        loading,
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
