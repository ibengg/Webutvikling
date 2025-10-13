import React from "react";
import ReactDOM from "react-dom/client";
import { ApolloProvider } from "@apollo/client/react";
import App from "./App.tsx";
import client from "./apollo-client";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { UserMovieListProvider } from "./context/UserMovieListProvider.tsx";
import { AuthProvider } from "./context/AuthProvider.tsx";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ApolloProvider client={client}>
      <AuthProvider>   
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <UserMovieListProvider>
            <App />
          </UserMovieListProvider>
        </BrowserRouter>
      </ AuthProvider> 
    </ApolloProvider>
  </React.StrictMode>,
);
