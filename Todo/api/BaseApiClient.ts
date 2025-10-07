import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { config, debugLog } from '../config';

// Storage keys
export const STORAGE_KEYS = {
  API_KEY: '@kku_cis_api_key',
  USER_DATA: '@kku_cis_user_data',
  ACCESS_TOKEN: '@kku_cis_access_token',
  REFRESH_TOKEN: '@kku_cis_refresh_token',
} as const;

// Common interfaces
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  statusCode?: number;
}

export interface ApiError {
  message: string;
  statusCode: number;
  details?: any;
}

// Base API Client Class
export class BaseApiClient {
  protected client: AxiosInstance;
  private userApiKey: string | null = null;

  constructor(baseURL?: string) {
    this.client = axios.create({
      baseURL: baseURL || config.apiBaseUrl,
      timeout: config.apiTimeout,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      async (config) => {
        debugLog('API Request:', {
          method: config.method?.toUpperCase(),
          url: config.url,
          baseURL: config.baseURL,
        });

        // Add environment API Key
        const envApiKey = require('../config').config.apiKey;
        if (envApiKey) {
          config.headers['X-API-Key'] = envApiKey;
          debugLog('Using environment API Key');
        }

        // Add user session API Key if available
        if (this.userApiKey) {
          config.headers['Authorization'] = `Bearer ${this.userApiKey}`;
          debugLog('Using user session API Key');
        } else {
          // Try to load from storage
          const storedApiKey = await AsyncStorage.getItem(STORAGE_KEYS.API_KEY);
          if (storedApiKey) {
            this.userApiKey = storedApiKey;
            config.headers['Authorization'] = `Bearer ${storedApiKey}`;
            debugLog('Using stored API Key');
          }
        }

        return config;
      },
      (error) => {
        debugLog('Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        debugLog('API Response:', {
          status: response.status,
          statusText: response.statusText,
          url: response.config.url,
        });
        return response;
      },
      async (error: AxiosError) => {
        debugLog('Response Error:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          url: error.config?.url,
        });

        // Handle 401 Unauthorized - clear stored credentials
        if (error.response?.status === 401) {
          await this.clearStoredCredentials();
        }

        return Promise.reject(this.handleError(error));
      }
    );
  }

  // Set user API key for session
  setUserApiKey(apiKey: string): void {
    this.userApiKey = apiKey;
  }

  // Clear user API key
  clearUserApiKey(): void {
    this.userApiKey = null;
  }

  // Store credentials
  async storeCredentials(apiKey: string, userData?: any): Promise<void> {
    try {
      const items: [string, string][] = [[STORAGE_KEYS.API_KEY, apiKey]];
      
      if (userData) {
        items.push([STORAGE_KEYS.USER_DATA, JSON.stringify(userData)]);
      }

      await AsyncStorage.multiSet(items);
      this.setUserApiKey(apiKey);
      debugLog('Credentials stored successfully');
    } catch (error) {
      debugLog('Error storing credentials:', error);
      throw new Error('ไม่สามารถบันทึกข้อมูลการเข้าสู่ระบบได้');
    }
  }

  // Load stored credentials
  async loadStoredCredentials(): Promise<{ apiKey: string; userData?: any } | null> {
    try {
      const values = await AsyncStorage.multiGet([
        STORAGE_KEYS.API_KEY,
        STORAGE_KEYS.USER_DATA,
      ]);

      const apiKey = values[0][1];
      const userDataString = values[1][1];

      if (apiKey) {
        const userData = userDataString ? JSON.parse(userDataString) : null;
        this.setUserApiKey(apiKey);
        debugLog('Credentials loaded from storage');
        return { apiKey, userData };
      }

      return null;
    } catch (error) {
      debugLog('Error loading credentials:', error);
      return null;
    }
  }

  // Clear stored credentials
  async clearStoredCredentials(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.API_KEY,
        STORAGE_KEYS.USER_DATA,
        STORAGE_KEYS.ACCESS_TOKEN,
        STORAGE_KEYS.REFRESH_TOKEN,
      ]);
      this.clearUserApiKey();
      debugLog('Credentials cleared');
    } catch (error) {
      debugLog('Error clearing credentials:', error);
    }
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    try {
      const apiKey = await AsyncStorage.getItem(STORAGE_KEYS.API_KEY);
      return !!apiKey;
    } catch (error) {
      debugLog('Error checking authentication:', error);
      return false;
    }
  }

  // Generic GET request
  async get<T>(endpoint: string, params?: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.get(endpoint, { params });
      return this.formatResponse(response);
    } catch (error) {
      throw error;
    }
  }

  // Generic POST request
  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.post(endpoint, data);
      return this.formatResponse(response);
    } catch (error) {
      throw error;
    }
  }

  // Generic PUT request
  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.put(endpoint, data);
      return this.formatResponse(response);
    } catch (error) {
      throw error;
    }
  }

  // Generic DELETE request
  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.delete(endpoint);
      return this.formatResponse(response);
    } catch (error) {
      throw error;
    }
  }

  // Format response to standard format
  private formatResponse<T>(response: AxiosResponse): ApiResponse<T> {
    return {
      success: true,
      data: response.data,
      statusCode: response.status,
    };
  }

  // Handle and format errors
  private handleError(error: AxiosError): ApiError {
    let message = 'เกิดข้อผิดพลาดในการเชื่อมต่อ';
    let statusCode = 0;
    let details = null;

    if (error.response) {
      statusCode = error.response.status;
      const data = error.response.data as any;
      
      switch (statusCode) {
        case 400:
          message = data?.message || 'ข้อมูลที่ส่งไม่ถูกต้อง';
          break;
        case 401:
          message = 'ไม่มีสิทธิ์เข้าถึง กรุณาเข้าสู่ระบบใหม่';
          break;
        case 403:
          message = 'ไม่มีสิทธิ์ในการดำเนินการนี้';
          break;
        case 404:
          message = 'ไม่พบข้อมูลที่ต้องการ';
          break;
        case 422:
          message = data?.message || 'ข้อมูลไม่ครบถ้วนหรือไม่ถูกต้อง';
          break;
        case 429:
          message = 'มีการเรียกใช้งาน API มากเกินไป กรุณารอสักครู่';
          break;
        case 500:
          message = 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์';
          break;
        default:
          message = data?.message || message;
      }
      
      details = data;
    } else if (error.request) {
      message = 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้';
      statusCode = 0;
    } else if (error.code === 'ECONNABORTED') {
      message = 'การเชื่อมต่อหมดเวลา';
      statusCode = 408;
    }

    const apiError: ApiError = {
      message,
      statusCode,
      details,
    };

    debugLog('API Error:', apiError);
    return apiError;
  }
}

// Export singleton instance
export const baseApiClient = new BaseApiClient();
export default BaseApiClient;