import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authApiService, User } from '../api';

interface AuthContextType {
  isLoggedIn: boolean;
  user: User | null;
  apiKey: string | null;
  loading: boolean;
  login: (apiKey: string, userData: User) => Promise<void>;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // ตรวจสอบสถานะการ login เมื่อเริ่มแอป
  const checkAuthStatus = async (): Promise<void> => {
    try {
      setLoading(true);
      const session = await authApiService.loadStoredCredentials();
      
      if (session) {
        setIsLoggedIn(true);
        setUser(session.userData);
        setApiKey(session.apiKey);
      } else {
        setIsLoggedIn(false);
        setUser(null);
        setApiKey(null);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      setIsLoggedIn(false);
      setUser(null);
      setApiKey(null);
    } finally {
      setLoading(false);
    }
  };

  // ฟังก์ชัน login
  const login = async (newApiKey: string, userData: User): Promise<void> => {
    try {
      await authApiService.storeCredentials(newApiKey, userData);
      setIsLoggedIn(true);
      setUser(userData);
      setApiKey(newApiKey);
    } catch (error) {
      console.error('Error during login:', error);
      throw error;
    }
  };

  // ฟังก์ชัน logout
  const logout = async (): Promise<void> => {
    try {
      await authApiService.logout();
      setIsLoggedIn(false);
      setUser(null);
      setApiKey(null);
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  // ตรวจสอบสถานะเมื่อ component mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const contextValue: AuthContextType = {
    isLoggedIn,
    user,
    apiKey,
    loading,
    login,
    logout,
    checkAuthStatus,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook สำหรับใช้ AuthContext
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;