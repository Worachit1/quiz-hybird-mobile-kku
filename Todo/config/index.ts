import Constants from 'expo-constants';

// Environment variables configuration
interface AppConfig {
  apiBaseUrl: string;
  apiLoginEndpoint: string;
  apiTimeout: number;
  apiKey?: string;
  defaultApiKey?: string;
  appName: string;
  appVersion: string;
  debugMode: boolean;
  enableMockLogin: boolean;
}

// Get environment variables from .env file
const getEnvVar = (key: string, defaultValue?: string): string => {
  // In Expo, environment variables are accessible via Constants.expoConfig.extra
  const value = Constants.expoConfig?.extra?.[key] || process.env[key];
  return value || defaultValue || '';
};

// App configuration object
export const config: AppConfig = {
  apiBaseUrl: getEnvVar('API_BASE_URL', 'https://cis.kku.ac.th/api'),
  apiLoginEndpoint: getEnvVar('API_LOGIN_ENDPOINT', '/auth/signin'),
  apiTimeout: parseInt(getEnvVar('API_TIMEOUT', '10000')),
  apiKey: getEnvVar('API_KEY'),
  defaultApiKey: getEnvVar('DEFAULT_API_KEY'),
  appName: getEnvVar('APP_NAME', 'KKU CIS Login App'),
  appVersion: getEnvVar('APP_VERSION', '1.0.0'),
  debugMode: getEnvVar('DEBUG_MODE', 'false').toLowerCase() === 'true',
  enableMockLogin: getEnvVar('ENABLE_MOCK_LOGIN', 'true').toLowerCase() === 'true',
};

// Utility functions
export const getApiUrl = (endpoint: string = ''): string => {
  return `${config.apiBaseUrl}${endpoint}`;
};

export const getLoginUrl = (): string => {
  return getApiUrl(config.apiLoginEndpoint);
};

// Debug log function
export const debugLog = (...args: any[]): void => {
  if (config.debugMode) {
    console.log('[DEBUG]', ...args);
  }
};

export default config;