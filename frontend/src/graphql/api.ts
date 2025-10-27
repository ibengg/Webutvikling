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

type GraphQLErrorLike = {
  graphQLErrors?: Array<{ message?: string }>;
  message?: string;
};

function extractMessage(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null) {
    const e = err as GraphQLErrorLike;
    const g = e.graphQLErrors?.[0]?.message;
    if (typeof g === "string" && g) return g;
    if (typeof e.message === "string" && e.message) return e.message;
  }
  return fallback;
}

export const api = {
  async login(data: LoginData): Promise<AuthResponse> {
    try {
      const result = await client.mutate<{ login: AuthResponse }, LoginData>({
        mutation: LOGIN_MUTATION,
        variables: data,
      });
      if (!result.data) throw new Error("No data returned from login mutation");
      return result.data.login;
    } catch (error: unknown) {
      throw new Error(extractMessage(error, "Login failed"));
    }
  },

  async register(data: RegisterData): Promise<AuthResponse> {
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
      return result.data.register;
    } catch (error: unknown) {
      throw new Error(extractMessage(error, "Registration failed"));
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
    } catch (error: unknown) {
      throw new Error(extractMessage(error, "Token verification failed"));
    }
  },
};
