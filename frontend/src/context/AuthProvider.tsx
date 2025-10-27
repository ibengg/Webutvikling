import React, { useState, useEffect } from "react";
import { AuthContext, type AuthUser } from "./authContext";

type User = { id: string; email: string; name: string };

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [user, setUserState] = useState<User | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUserId = localStorage.getItem("userId");
    const storedUser = localStorage.getItem("user");

    if (storedToken) setToken(storedToken);
    if (storedUserId) setUserId(storedUserId);
    if (storedUser) {
      try {
        setUserState(JSON.parse(storedUser) as User);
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

  const setUser = (newUser: AuthUser) => {
    setUserState(newUser as User | null);
    if (newUser) {
      localStorage.setItem("user", JSON.stringify(newUser));
    } else {
      localStorage.removeItem("user");
    }
  };

  const logout = () => {
    const prevUser = localStorage.getItem("userId");
    if (prevUser) localStorage.removeItem(`um:list:${prevUser}:v1`);
    localStorage.removeItem("um:list:anonymous:v1");

    setToken(null);
    setUserId(null);
    setUserState(null);
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("user");
  };

  const value = {
    isAuthenticated: !!token,
    token,
    userId,
    user: (user as AuthUser) ?? null,
    login,
    setUser,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
