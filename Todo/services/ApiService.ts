import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosInstance } from 'axios';
import { config, debugLog } from '../config';

const API_KEY_STORAGE = '@kku_cis_api_key';
const USER_DATA_STORAGE = '@kku_cis_user_data';

interface User {
  id: string;
  email: string;
  name: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

class ApiService {
  private apiClient: AxiosInstance;
  private apiKey: string | null = null;

  constructor() {
    debugLog('Initializing ApiService with config:', {
      baseURL: config.apiBaseUrl,
      timeout: config.apiTimeout
    });
    
    this.apiClient = axios.create({
      baseURL: config.apiBaseUrl,
      timeout: config.apiTimeout,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    // Request interceptor เพื่อเพิ่ม API key
    this.apiClient.interceptors.request.use(
      (config) => {
        // เพิ่ม API Key จาก environment ถ้ามี
        const envApiKey = require('../config').config.apiKey;
        if (envApiKey) {
          config.headers['X-API-Key'] = envApiKey;
          debugLog('Using environment API Key');
        }
        
        // เพิ่ม User API key จาก session ถ้ามี (มีความสำคัญสูงกว่า)
        if (this.apiKey) {
          config.headers.Authorization = `Bearer ${this.apiKey}`;
          debugLog('Using user session API Key');
        }
        
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor เพื่อจัดการ error
    this.apiClient.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token หมดอายุ ให้ logout
          this.logout();
        }
        return Promise.reject(error);
      }
    );
  }

  // ตั้งค่า API Key
  setApiKey(apiKey: string): void {
    this.apiKey = apiKey;
  }

  // เก็บ API Key และข้อมูลผู้ใช้
  async saveUserSession(apiKey: string, userData: User): Promise<void> {
    try {
      await AsyncStorage.multiSet([
        [API_KEY_STORAGE, apiKey],
        [USER_DATA_STORAGE, JSON.stringify(userData)],
      ]);
      this.setApiKey(apiKey);
    } catch (error) {
      console.error('Error saving user session:', error);
      throw new Error('ไม่สามารถบันทึกข้อมูลผู้ใช้ได้');
    }
  }

  // โหลด API Key และข้อมูลผู้ใช้จาก storage
  async loadUserSession(): Promise<{ apiKey: string; userData: User } | null> {
    try {
      const values = await AsyncStorage.multiGet([
        API_KEY_STORAGE,
        USER_DATA_STORAGE,
      ]);

      const apiKey = values[0][1];
      const userDataString = values[1][1];

      if (apiKey && userDataString) {
        const userData = JSON.parse(userDataString);
        this.setApiKey(apiKey);
        return { apiKey, userData };
      }

      return null;
    } catch (error) {
      console.error('Error loading user session:', error);
      return null;
    }
  }

  // ลบข้อมูลผู้ใช้
  async logout(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([API_KEY_STORAGE, USER_DATA_STORAGE]);
      this.apiKey = null;
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }

  // ตรวจสอบว่ามี session หรือไม่
  async isLoggedIn(): Promise<boolean> {
    try {
      const apiKey = await AsyncStorage.getItem(API_KEY_STORAGE);
      return !!apiKey;
    } catch (error) {
      console.error('Error checking login status:', error);
      return false;
    }
  }

  // เรียก API แบบ GET
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const response = await this.apiClient.get(endpoint);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  // เรียก API แบบ POST
  async post<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.apiClient.post(endpoint, data);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  // เรียก API แบบ PUT
  async put<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.apiClient.put(endpoint, data);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  // เรียก API แบบ DELETE
  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const response = await this.apiClient.delete(endpoint);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  // จัดการ error
  private handleError(error: any): Error {
    let message = 'เกิดข้อผิดพลาดในการเชื่อมต่อ';

    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;

      switch (status) {
        case 400:
          message = data.message || 'ข้อมูลที่ส่งไม่ถูกต้อง';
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
          message = data.message || 'ข้อมูลไม่ครบถ้วน';
          break;
        case 500:
          message = 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์';
          break;
        default:
          message = data.message || message;
      }
    } else if (error.request) {
      message = 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้';
    } else if (error.code === 'ECONNABORTED') {
      message = 'การเชื่อมต่อหมดเวลา';
    }

    return new Error(message);
  }
}

// Export singleton instance
export const apiService = new ApiService();
export type { User, ApiResponse };