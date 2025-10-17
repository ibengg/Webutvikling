// frontend/src/graphql/api.ts

import client from "../apollo-client";
import {
  LOGIN_MUTATION,
  REGISTER_MUTATION,
  VERIFY_TOKEN_QUERY,
} from "./authQueries";

interface LoginData {
  email: string;
  password: string;
}

interface RegisterData {
  email: string;
  password: string;
  name?: string;
}

interface AuthResponse {
  success: boolean;
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

export const api = {
  async login(data: LoginData): Promise<AuthResponse> {
    console.log("Attempting GraphQL login for:", data.email);

    try {
      const result = await client.mutate<{ login: AuthResponse }, LoginData>({
        mutation: LOGIN_MUTATION,
        variables: data,
      });

      if (!result.data) throw new Error("No data returned from login mutation");

      console.log("Login successful:", result.data.login);
      return result.data.login;
    } catch (error: any) {
      console.error("Login failed:", error);
      const message =
        error.graphQLErrors?.[0]?.message || error.message || "Login failed";
      throw new Error(message);
    }
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    console.log("Attempting GraphQL registration for:", data.email);

    try {
      const result = await client.mutate<
        { register: AuthResponse },
        RegisterData
      >({
        mutation: REGISTER_MUTATION,
        variables: data,
      });

      if (!result.data)
        throw new Error("No data returned from register mutation");

      console.log("Registration successful:", result.data.register);
      return result.data.register;
    } catch (error: any) {
      console.error("Registration failed:", error);
      const message =
        error.graphQLErrors?.[0]?.message ||
        error.message ||
        "Registration failed";
      throw new Error(message);
    }
  },

  async verify(token: string): Promise<AuthResponse> {
    try {
      const result = await client.query<
        { verifyToken: AuthResponse },
        { token: string }
      >({
        query: VERIFY_TOKEN_QUERY,
        variables: { token },
        fetchPolicy: "network-only",
      });

      if (!result.data)
        throw new Error("No data returned from verifyToken query");

      return result.data.verifyToken;
    } catch (error: any) {
      const message =
        error.graphQLErrors?.[0]?.message ||
        error.message ||
        "Token verification failed";
      throw new Error(message);
    }
  },
};
