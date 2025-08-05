import { User, UserRole, LoginCredentials, RegisterData, AuthResponse } from './types';

// Use the same API base as the main service
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001';

class RealAuthApi {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      // Use the development login endpoint for now
      const response = await fetch(`${API_BASE_URL}/api/auth/dev-login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: credentials.email
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Login failed');
      }

      const data = await response.json();
      
      // Store the auth token in localStorage for the API client to use
      localStorage.setItem('access_token', data.access_token);
      if (data.refresh_token) {
        localStorage.setItem('refresh_token', data.refresh_token);
      }

      // Map backend user to frontend User type
      const user: User = {
        id: data.user.id.toString(),
        email: data.user.email,
        name: data.user.name,
        role: data.user.role === 'ADMIN' ? UserRole.ADMIN : UserRole.CUSTOMER,
        createdAt: data.user.created_at || new Date().toISOString(),
        lastLogin: data.user.last_login || new Date().toISOString()
      };

      return {
        user,
        token: data.access_token,
        expiresIn: data.expires_in || 86400 // Default to 24 hours
      };
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    // For development, we'll use the dev-login endpoint
    // In production, implement proper registration
    return this.login({ email: data.email, password: data.password });
  }

  async logout(): Promise<void> {
    // Clear the auth tokens from localStorage
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('reprotech_auth_user');
  }

  async validateToken(token: string): Promise<User | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        return null;
      }

      const userData = await response.json();

      // Map backend user to frontend User type
      return {
        id: userData.id.toString(),
        email: userData.email,
        name: userData.name,
        role: userData.role === 'ADMIN' ? UserRole.ADMIN : UserRole.CUSTOMER,
        createdAt: userData.created_at || new Date().toISOString(),
        lastLogin: userData.last_login || new Date().toISOString()
      };
    } catch (error) {
      console.error('Token validation error:', error);
      return null;
    }
  }

  async refreshToken(refreshToken: string): Promise<string> {
    try {
      // For now, just return the same token as our backend doesn't have refresh endpoint
      // In a real implementation, this would call a refresh endpoint
      const token = localStorage.getItem('access_token');
      if (token) {
        return token;
      }
      throw new Error('No token available');
    } catch (error) {
      console.error('Token refresh error:', error);
      throw error;
    }
  }

  async updateProfile(userId: string, updates: Partial<User>): Promise<User> {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error('Profile update failed');
      }

      const userData = await response.json();

      // Map backend user to frontend User type
      return {
        id: userData.id.toString(),
        email: userData.email,
        name: userData.full_name,
        role: userData.role === 'admin' ? UserRole.ADMIN : UserRole.CUSTOMER,
        createdAt: userData.created_at,
        lastLogin: userData.last_login || new Date().toISOString()
      };
    } catch (error) {
      console.error('Profile update error:', error);
      throw error;
    }
  }
}

export const realAuthApi = new RealAuthApi(); 
