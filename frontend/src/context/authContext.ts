import { createContext, useContext } from "react";

export type AuthUser = {
  id: string;
  email: string;
  name?: string | null;
} | null;

export type AuthContextValue = {
  isAuthenticated: boolean;
  token: string | null;
  userId: string | null;
  user: AuthUser;
  login: (token: string, userId?: string) => void;
  setUser: (u: AuthUser) => void;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
