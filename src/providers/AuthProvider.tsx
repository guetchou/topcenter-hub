import api from '@/services/api';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface AuthContextType {
  isLoggedIn: boolean;
  isRestoring: boolean;
  user: {
    id?: string;
    name?: string;
    email?: string;
    role?: string;
  } | null;
  impersonatedUser: {
    id?: string;
    name?: string;
    email?: string;
    role?: string;
  } | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  stopImpersonation: () => void;
}

const defaultAuthContext: AuthContextType = {
  isLoggedIn: false,
  isRestoring: false,
  user: null,
  impersonatedUser: null,
  login: async () => false,
  logout: () => {},
  stopImpersonation: () => {}
};

const AuthContext = createContext<AuthContextType>(defaultAuthContext);

export const useAuth = () => useContext(AuthContext);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [isRestoring, setIsRestoring] = useState(() => Boolean(localStorage.getItem('auth_token')));
  const [user, setUser] = useState<AuthContextType['user']>(null);
  const [impersonatedUser, setImpersonatedUser] = useState<AuthContextType['impersonatedUser']>(null);

  const normalize = (account: {id: number; email: string; fullName: string; role: string}) => ({
    id: String(account.id), email: account.email, name: account.fullName, role: account.role,
  });

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) return;
    const controller = new AbortController();
    api.get('/auth/session', { signal: controller.signal })
      .then(({ data }) => {
        if (localStorage.getItem('auth_token') === token) setUser(normalize(data.user));
      })
      .catch(() => {})
      .finally(() => { if (!controller.signal.aborted) setIsRestoring(false); });
    return () => controller.abort();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('auth_token', data.token);
      setUser(normalize(data.user));
      return true;
    } catch {
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    setUser(null);
    setImpersonatedUser(null);
  };

  const stopImpersonation = () => {
    setImpersonatedUser(null);
  };

  return (
    <AuthContext.Provider value={{ 
      isLoggedIn: Boolean(user),
      isRestoring,
      user, 
      impersonatedUser,
      login, 
      logout,
      stopImpersonation 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
