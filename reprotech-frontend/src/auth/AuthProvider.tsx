import React, { createContext, useEffect, useState, ReactNode } from 'react';
import { AuthContextType, AuthState, LoginCredentials, RegisterData, User, UserRole } from './types';
// import { mockAuthApi } from './mockAuthApi';
import { realAuthApi } from './realAuthApi';

// Storage keys
const TOKEN_KEY = 'access_token';
const USER_KEY = 'reprotech_auth_user';

// Create auth context
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  console.log('[AUTH PROVIDER] AuthProvider component mounting...');
  
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    loading: true
  });

  // Debug auth state changes
  useEffect(() => {
    console.log('[AUTH PROVIDER] Auth state changed:', {
      isAuthenticated: authState.isAuthenticated,
      loading: authState.loading,
      hasUser: !!authState.user,
      hasToken: !!authState.token
    });
  }, [authState]);

  // Initialize auth state from localStorage
  useEffect(() => {
    console.log('[AUTH PROVIDER] useEffect triggered - initializing auth...');
    
    const initializeAuth = async () => {
      console.log('[AUTH PROVIDER] initializeAuth function called');
      
      try {
        const savedToken = localStorage.getItem(TOKEN_KEY);
        const savedUser = localStorage.getItem(USER_KEY);

        console.log('[DEV] Checking saved auth - token exists:', !!savedToken, 'user exists:', !!savedUser);

        if (savedToken && savedUser) {
          // In development mode, trust the saved token
          if (import.meta.env.DEV) {
            try {
              const user = JSON.parse(savedUser);
              console.log('[DEV] Using saved token:', savedToken.substring(0, 20) + '...');
              console.log('[DEV] Saved user:', user);
              
              setAuthState({
                user,
                token: savedToken,
                isAuthenticated: true,
                loading: false
              });
              
              console.log('[DEV] Auth state set from saved token');
              return;
            } catch (error) {
              console.warn('[DEV] Failed to parse saved user, falling back to auto-login');
              // Fall through to auto-login
            }
          } else {
            // Validate saved token in production
            const user = await realAuthApi.validateToken(savedToken);
            
            if (user) {
              setAuthState({
                user,
                token: savedToken,
                isAuthenticated: true,
                loading: false
              });
            } else {
              // Token is invalid, clear storage
              localStorage.removeItem(TOKEN_KEY);
              localStorage.removeItem(USER_KEY);
              setAuthState({
                user: null,
                token: null,
                isAuthenticated: false,
                loading: false
              });
            }
          }
        } else {
          // Auto-login for development mode
          if (import.meta.env.DEV) {
            try {
              console.log('[DEV] Auto-login for development mode');
              // Use dev-login endpoint for development
              const response = await fetch('/api/auth/dev-login', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
              });
              console.log('[DEV] Dev-login response status:', response.status);
              if (response.ok) {
                const data = await response.json();
                console.log('[DEV] Dev-login response data:', data);
                if (data && data.access_token) {
                  // Save to localStorage
                  localStorage.setItem(TOKEN_KEY, data.access_token);
                  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
                  if (data.refresh_token) {
                    localStorage.setItem('refresh_token', data.refresh_token);
                  }
                  setAuthState({
                    user: data.user,
                    token: data.access_token,
                    isAuthenticated: true,
                    loading: false
                  });
                  console.log('[DEV] Dev-login successful, token saved to localStorage');
                  return;
                } else {
                  console.warn('[DEV] Dev-login failed - no token received:', data);
                }
              } else {
                const errorText = await response.text();
                console.warn('[DEV] Dev-login failed - response not ok:', response.status, response.statusText, errorText);
              }
              console.warn('[DEV] Dev-login failed, continuing without authentication');
            } catch (error) {
              console.warn('[DEV] Dev-login failed, continuing without authentication:', error);
            }
          }
          // No saved auth, set as not authenticated
          console.log('[AUTH PROVIDER] No saved auth found, setting as not authenticated');
          setAuthState({
            user: null,
            token: null,
            isAuthenticated: false,
            loading: false
          });
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        setAuthState({
          user: null,
          token: null,
          isAuthenticated: false,
          loading: false
        });
      }
    };

    console.log('[AUTH PROVIDER] About to call initializeAuth()');
    initializeAuth();
    console.log('[AUTH PROVIDER] initializeAuth() called');
  }, []);

  // Auto token refresh
  useEffect(() => {
    if (!authState.token || !authState.isAuthenticated) return;

    const refreshInterval = setInterval(async () => {
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }
        
        const response = await fetch('/api/auth/refresh', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ refreshToken }),
        });
        
        const data = await response.json();
        
        if (!data.success) {
          throw new Error(data.message || 'Token refresh failed');
        }
        
        localStorage.setItem(TOKEN_KEY, data.data.token);
        if (data.data.refreshToken) {
          localStorage.setItem('refresh_token', data.data.refreshToken);
        }
        
        setAuthState(prev => ({
          ...prev,
          token: data.data.token
        }));
      } catch (error) {
        console.error('Token refresh failed:', error);
        logout();
      }
    }, 23 * 60 * 60 * 1000); // Refresh every 23 hours

    return () => clearInterval(refreshInterval);
  }, [authState.token, authState.isAuthenticated]);

  const login = async (credentials: LoginCredentials): Promise<void> => {
    try {
      setAuthState(prev => ({ ...prev, loading: true }));
      // Always use real backend authentication
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });
      if (!response.ok) {
        throw new Error('Login failed');
      }
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Login failed');
      }
      // Save to localStorage
      localStorage.setItem(TOKEN_KEY, data.data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data.data.user));
      if (data.data.refreshToken) {
        localStorage.setItem('refresh_token', data.data.refreshToken);
      }
      setAuthState({
        user: data.data.user,
        token: data.data.token,
        isAuthenticated: true,
        loading: false
      });
    } catch (error) {
      setAuthState(prev => ({ ...prev, loading: false }));
      throw error;
    }
  };

  const register = async (data: RegisterData): Promise<void> => {
    try {
      setAuthState(prev => ({ ...prev, loading: true }));
      
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      const responseData = await response.json();
      
      if (!responseData.success) {
        throw new Error(responseData.message || 'Registration failed');
      }
      
      // Save to localStorage
      localStorage.setItem(TOKEN_KEY, responseData.data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(responseData.data.user));
      if (responseData.data.refreshToken) {
        localStorage.setItem('refresh_token', responseData.data.refreshToken);
      }
      
      setAuthState({
        user: responseData.data.user,
        token: responseData.data.token,
        isAuthenticated: true,
        loading: false
      });
    } catch (error) {
      setAuthState(prev => ({ ...prev, loading: false }));
      throw error;
    }
  };

  const logout = (): void => {
    // Clear localStorage
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem('refresh_token');
    
    // Reset auth state
    setAuthState({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false
    });
  };

  const updateUser = async (updates: Partial<User>): Promise<void> => {
    if (!authState.user) return;
    
    try {
      const response = await fetch(`/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authState.token}`,
        },
        body: JSON.stringify(updates),
      });
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Update failed');
      }
      
      const updatedUser = data.data.user;
      
      // Update localStorage
      localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
      
      // Update state
      setAuthState(prev => ({
        ...prev,
        user: updatedUser
      }));
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  };

  const contextValue: AuthContextType = {
    ...authState,
    login,
    register,
    logout,
    updateUser,
    updateProfile: updateUser
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};
