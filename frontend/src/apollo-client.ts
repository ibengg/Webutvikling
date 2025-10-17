import { ApolloClient, InMemoryCache } from "@apollo/client/core";
import { HttpLink } from "@apollo/client/link/http";
import { SetContextLink } from "@apollo/client/link/context";

const httpLink = new HttpLink({
  uri: import.meta.env.VITE_API_URL ?? "http://localhost:3001/graphql",
});

const authLink = new SetContextLink(({ headers }, _) => {
  const token = localStorage.getItem("token");
  console.log(
    "[Apollo] Sending auth header:",
    token ? `Bearer ${token.substring(0, 20)}...` : "No token"
  );

  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  };
});

const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});

export default client;
