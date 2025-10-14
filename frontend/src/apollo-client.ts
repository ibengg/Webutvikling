import { ApolloClient, InMemoryCache } from "@apollo/client/core";
import { HttpLink } from "@apollo/client/link/http";
import { SetContextLink } from "@apollo/client/link/context";

const httpLink = new HttpLink({
  uri: import.meta.env.VITE_API_URL ?? "http://localhost:3001/graphql",
});

const authLink = new SetContextLink(({ headers }, _) => {
  const userId = localStorage.getItem("userId"); //local storage funker fint for demo; For produksjon: bruk heller HttpOnly cookies
  return { headers: { ...headers, ...(userId ? { "x-user-id": userId } : {}) } };
});

const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});

export default client;
