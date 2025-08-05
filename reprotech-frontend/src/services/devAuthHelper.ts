/**
 * Development Authentication Helper
 * Provides automatic login functionality for development and testing
 */

import { FastApiAuthService } from './fastApiAuthService';

export class DevAuthHelper {
  private static authService = new FastApiAuthService();

  /**
   * Automatically log in as admin for development using dev-login endpoint
   */
  static async autoLogin(): Promise<boolean> {
    try {
      console.log('🔧 Development mode: Attempting automatic login...');
      
      // Use the dev-login endpoint for automatic authentication
      const response = await fetch('/api/auth/dev-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Login failed: ${response.status}`);
      }

      const data = await response.json();
      
      if (data && data.access_token) {
        // Store the authentication data
        localStorage.setItem('access_token', data.access_token);
        localStorage.setItem('refresh_token', data.refresh_token);
        localStorage.setItem('reprotech_auth_user', JSON.stringify(data.user));
        
        console.log('✅ Development mode: Automatic login successful');
        console.log('User:', data.user.full_name);
        console.log('Role:', data.user.role);
        return true;
      } else {
        console.log('❌ Development mode: Automatic login failed - no token received');
        return false;
      }
    } catch (error) {
      console.log('❌ Development mode: Automatic login error:', error);
      return false;
    }
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  /**
   * Get current user info
   */
  static getCurrentUser() {
    return this.authService.getUser();
  }

  /**
   * Logout user
   */
  static logout(): void {
    this.authService.clearAuthData();
    console.log('🔧 Development mode: User logged out');
  }

  /**
   * Show authentication status
   */
  static showStatus(): void {
    const isAuth = this.isAuthenticated();
    const user = this.getCurrentUser();
    
    console.log('🔧 Development Authentication Status:');
    console.log('Authenticated:', isAuth);
    if (user) {
      console.log('User:', user.full_name);
      console.log('Email:', user.email);
      console.log('Role:', user.role);
    } else {
      console.log('No user logged in');
    }
  }

  /**
   * Initialize development authentication
   */
  static async init(): Promise<void> {
    if (process.env.NODE_ENV === 'development') {
      console.log('🔧 Development mode: Initializing authentication...');
      
      if (!this.isAuthenticated()) {
        console.log('🔧 Development mode: No user logged in, attempting auto-login...');
        await this.autoLogin();
      } else {
        console.log('🔧 Development mode: User already authenticated');
        this.showStatus();
      }
    }
  }
}

// Auto-initialize in development mode
if (process.env.NODE_ENV === 'development') {
  DevAuthHelper.init().catch(console.error);
}

export default DevAuthHelper; 
