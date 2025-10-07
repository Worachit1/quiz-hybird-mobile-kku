import { BaseApiClient, ApiResponse } from './BaseApiClient';
import { config, getLoginUrl, debugLog } from '../config';

// Auth-related interfaces
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  apiKey?: string;
  accessToken?: string;
  refreshToken?: string;
  user?: User;
  message?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role?: string;
  department?: string;
  studentId?: string;
  staffId?: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  studentId?: string;
  department?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// Auth API Service Class
export class AuthApiService extends BaseApiClient {
  constructor() {
    super();
  }

  // Login with email and password
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      debugLog('Auth API: Attempting login', { email: credentials.email });

      // Prepare headers with API Key
      const headers: any = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      };

      // Add environment API Key if available
      if (config.apiKey) {
        headers['X-API-Key'] = config.apiKey;
        debugLog('Auth API: Using environment API Key');
      }

      const response = await this.client.post(
        config.apiLoginEndpoint,
        {
          email: credentials.email.trim(),
          password: credentials.password,
        },
        {
          headers,
          timeout: config.apiTimeout,
        }
      );

      debugLog('Auth API: Login response received', {
        status: response.status,
        hasData: !!response.data,
      });

      const data: LoginResponse = response.data;

      // Store credentials if login successful
      if (data.success && (data.apiKey || data.accessToken)) {
        const tokenToStore = data.apiKey || data.accessToken!;
        await this.storeCredentials(tokenToStore, data.user);
        debugLog('Auth API: Credentials stored successfully');
      }

      return data;
    } catch (error: any) {
      debugLog('Auth API: Login error', error);
      throw error;
    }
  }

  // Register new user
  async register(userData: RegisterRequest): Promise<ApiResponse<User>> {
    try {
      debugLog('Auth API: Attempting registration', { email: userData.email });

      const response = await this.post<User>('/auth/register', userData);
      
      debugLog('Auth API: Registration response received');
      return response;
    } catch (error) {
      debugLog('Auth API: Registration error', error);
      throw error;
    }
  }

  // Forgot password
  async forgotPassword(request: ForgotPasswordRequest): Promise<ApiResponse<any>> {
    try {
      debugLog('Auth API: Forgot password request', { email: request.email });

      const response = await this.post('/auth/forgot-password', request);
      
      debugLog('Auth API: Forgot password response received');
      return response;
    } catch (error) {
      debugLog('Auth API: Forgot password error', error);
      throw error;
    }
  }

  // Reset password
  async resetPassword(request: ResetPasswordRequest): Promise<ApiResponse<any>> {
    try {
      debugLog('Auth API: Reset password request');

      const response = await this.post('/auth/reset-password', request);
      
      debugLog('Auth API: Reset password response received');
      return response;
    } catch (error) {
      debugLog('Auth API: Reset password error', error);
      throw error;
    }
  }

  // Change password
  async changePassword(request: ChangePasswordRequest): Promise<ApiResponse<any>> {
    try {
      debugLog('Auth API: Change password request');

      const response = await this.post('/auth/change-password', request);
      
      debugLog('Auth API: Change password response received');
      return response;
    } catch (error) {
      debugLog('Auth API: Change password error', error);
      throw error;
    }
  }

  // Get current user profile
  async getProfile(): Promise<ApiResponse<User>> {
    try {
      debugLog('Auth API: Getting user profile');

      const response = await this.get<User>('/auth/profile');
      
      debugLog('Auth API: Profile response received');
      return response;
    } catch (error) {
      debugLog('Auth API: Get profile error', error);
      throw error;
    }
  }

  // Update user profile
  async updateProfile(userData: Partial<User>): Promise<ApiResponse<User>> {
    try {
      debugLog('Auth API: Updating user profile');

      const response = await this.put<User>('/auth/profile', userData);
      
      debugLog('Auth API: Profile update response received');
      return response;
    } catch (error) {
      debugLog('Auth API: Update profile error', error);
      throw error;
    }
  }

  // Logout
  async logout(): Promise<void> {
    try {
      debugLog('Auth API: Logging out');

      // Call logout endpoint if available
      try {
        await this.post('/auth/logout');
      } catch (error) {
        // Ignore logout endpoint errors
        debugLog('Auth API: Logout endpoint error (ignored)', error);
      }

      // Clear stored credentials
      await this.clearStoredCredentials();
      
      debugLog('Auth API: Logout completed');
    } catch (error) {
      debugLog('Auth API: Logout error', error);
      throw error;
    }
  }

  // Refresh token
  async refreshToken(): Promise<LoginResponse> {
    try {
      debugLog('Auth API: Refreshing token');

      const response = await this.post<LoginResponse>('/auth/refresh');
      
      // Update stored credentials if successful
      if (response.data && response.data.apiKey) {
        await this.storeCredentials(response.data.apiKey, response.data.user);
      }

      debugLog('Auth API: Token refresh response received');
      return response.data!;
    } catch (error) {
      debugLog('Auth API: Token refresh error', error);
      throw error;
    }
  }

  // Verify token
  async verifyToken(): Promise<ApiResponse<{ valid: boolean; user?: User }>> {
    try {
      debugLog('Auth API: Verifying token');

      const response = await this.get<{ valid: boolean; user?: User }>('/auth/verify');
      
      debugLog('Auth API: Token verification response received');
      return response;
    } catch (error) {
      debugLog('Auth API: Token verification error', error);
      throw error;
    }
  }
}

// Export singleton instance
export const authApiService = new AuthApiService();
export default AuthApiService;