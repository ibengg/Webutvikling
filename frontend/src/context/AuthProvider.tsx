// frontend/src/context/AuthProvider.tsx

import React, { createContext, useState, useContext, useEffect } from "react";

interface User {
  id: string;
  email: string;
  name: string;
}

type AuthContextType = {
  isAuthenticated: boolean;
  token: string | null;
  userId: string | null;
  user: User | null;
  login: (token: string, userId?: string) => void;
  setUser: (user: User) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [user, setUserState] = useState<User | null>(null);

  useEffect(() => {
    // Hydrate from localStorage on mount
    const storedToken = localStorage.getItem("token");
    const storedUserId = localStorage.getItem("userId");
    const storedUser = localStorage.getItem("user");
    
    if (storedToken) {
      setToken(storedToken);
    }
    if (storedUserId) {
      setUserId(storedUserId);
    }
    if (storedUser) {
      try {
        setUserState(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse stored user:", e);
      }
    }
  }, []);

  const login = (newToken: string, newUserId?: string) => {
    setToken(newToken);
    localStorage.setItem("token", newToken);
    
    if (newUserId) {
      setUserId(newUserId);
      localStorage.setItem("userId", newUserId);
    }
  };

  const setUser = (newUser: User) => {
    setUserState(newUser);
    localStorage.setItem("user", JSON.stringify(newUser));
  };

  const logout = () => {
    // Clear any user-specific data
    const prevUser = localStorage.getItem("userId");
    if (prevUser) {
      localStorage.removeItem(`um:list:${prevUser}:v1`);
    }
    
    // Clear anonymous data
    localStorage.removeItem("um:list:anonymous:v1");
    
    // Clear auth data
    setToken(null);
    setUserId(null);
    setUserState(null);
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider 
      value={{ 
        isAuthenticated: !!token, 
        token, 
        userId, 
        user,
        login, 
        setUser,
        logout 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
