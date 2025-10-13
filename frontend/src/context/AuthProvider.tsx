import React, { createContext, useState, useContext, useEffect } from "react";

type AuthContextType = {
  isAuthenticated: boolean;
  token: string | null;
  userId: string | null;
  login: (token: string, userId?: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    // Hydrer ved oppstart
    setToken(localStorage.getItem("token"));
    setUserId(localStorage.getItem("userId"));
  }, []);

  const login = (newToken: string, newUserId?: string) => {
    setToken(newToken);
    localStorage.setItem("token", newToken); // Save token to localStorage

    // Hvis du har userId ved login: lagre den
    if (newUserId) {
      setUserId(newUserId);
      localStorage.setItem("userId", newUserId);
    }
  };

  const logout = () => {
    const prevUser = localStorage.getItem("userId");
    if (prevUser) {
      localStorage.removeItem(`um:list:${prevUser}:v1`);
    }
    // rydder evt. gammel anonym nøkkel
    localStorage.removeItem("um:list:anonymous:v1");
  
    setToken(null);
    setUserId(null);
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!token, token, userId, login, logout  }}>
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