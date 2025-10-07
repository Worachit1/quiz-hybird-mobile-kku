// Base API Client
export { BaseApiClient, baseApiClient, STORAGE_KEYS } from './BaseApiClient';
export type { ApiResponse, ApiError } from './BaseApiClient';

// Auth API Service
export { AuthApiService, authApiService } from './AuthApiService';
export type {
  LoginRequest,
  LoginResponse,
  User,
  RegisterRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
} from './AuthApiService';

// Todo API Service
export { TodoApiService, todoApiService } from './TodoApiService';
export type {
  Todo,
  CreateTodoRequest,
  UpdateTodoRequest,
  TodoListQuery,
  TodoListResponse,
  TodoStats,
} from './TodoApiService';

// Import classes for factory
import { BaseApiClient } from './BaseApiClient';
import { AuthApiService } from './AuthApiService';
import { TodoApiService } from './TodoApiService';
import { authApiService } from './AuthApiService';
import { todoApiService } from './TodoApiService';

// API Factory - สำหรับสร้าง API services ใหม่
export class ApiFactory {
  static createAuthService(): AuthApiService {
    return new AuthApiService();
  }

  static createTodoService(): TodoApiService {
    return new TodoApiService();
  }

  static createCustomService(baseURL?: string): BaseApiClient {
    return new BaseApiClient(baseURL);
  }
}

// Default exports
export default {
  auth: authApiService,
  todo: todoApiService,
  factory: ApiFactory,
};