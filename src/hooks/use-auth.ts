'use client';

import React, { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { User, AuthTokens } from '@/lib/auth/jwt';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, name?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tokens, setTokens] = useState<AuthTokens | null>(null);

  const isAuthenticated = !!user && !!tokens;

  // 初始化认证状态
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      const storedTokens = localStorage.getItem('auth_tokens');
      if (storedTokens) {
        const parsedTokens: AuthTokens = JSON.parse(storedTokens);

        // 验证访问令牌是否仍然有效
        const response = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${parsedTokens.accessToken}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
          setTokens(parsedTokens);
        } else {
          // 访问令牌无效，尝试刷新
          const refreshSuccess = await refreshTokens();
          if (!refreshSuccess) {
            clearAuth();
          }
        }
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      clearAuth();
    } finally {
      setIsLoading(false);
    }
  };

  const refreshTokens = async (): Promise<boolean> => {
    try {
      const storedTokens = localStorage.getItem('auth_tokens');
      if (!storedTokens) return false;

      const parsedTokens: AuthTokens = JSON.parse(storedTokens);

      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refreshToken: parsedTokens.refreshToken,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setTokens(data.tokens);
        setUser(data.user);
        localStorage.setItem('auth_tokens', JSON.stringify(data.tokens));
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      return false;
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setUser(data.user);
        setTokens(data.tokens);
        localStorage.setItem('auth_tokens', JSON.stringify(data.tokens));
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Network error' };
    }
  };

  const register = async (email: string, password: string, name?: string) => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, name }),
      });

      const data = await response.json();

      if (response.ok) {
        setUser(data.user);
        setTokens(data.tokens);
        localStorage.setItem('auth_tokens', JSON.stringify(data.tokens));
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('Register error:', error);
      return { success: false, error: 'Network error' };
    }
  };

  const logout = async () => {
    try {
      if (tokens) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            refreshToken: tokens.refreshToken,
          }),
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearAuth();
    }
  };

  const refreshAuth = async () => {
    const success = await refreshTokens();
    if (!success) {
      clearAuth();
    }
  };

  const clearAuth = () => {
    setUser(null);
    setTokens(null);
    localStorage.removeItem('auth_tokens');
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    refreshAuth,
  };

  return React.createElement(
    AuthContext.Provider,
    { value },
    children
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// 辅助函数：带认证的API请求
export async function authenticatedFetch(url: string, options: RequestInit = {}) {
  const storedTokens = localStorage.getItem('auth_tokens');
  const tokens: AuthTokens | null = storedTokens ? JSON.parse(storedTokens) : null;

  const headers = {
    'Content-Type': 'application/json',
    ...(tokens && { 'Authorization': `Bearer ${tokens.accessToken}` }),
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // 如果返回401，尝试刷新令牌
  if (response.status === 401 && tokens) {
    try {
      const refreshResponse = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: tokens.refreshToken }),
      });

      if (refreshResponse.ok) {
        const refreshData = await refreshResponse.json();
        localStorage.setItem('auth_tokens', JSON.stringify(refreshData.tokens));

        // 重新尝试原始请求
        const newHeaders = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${refreshData.tokens.accessToken}`,
          ...options.headers,
        };

        return fetch(url, {
          ...options,
          headers: newHeaders,
        });
      } else {
        // 刷新失败，清除认证信息
        localStorage.removeItem('auth_tokens');
        window.location.href = '/login';
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      localStorage.removeItem('auth_tokens');
      window.location.href = '/login';
    }
  }

  return response;
}