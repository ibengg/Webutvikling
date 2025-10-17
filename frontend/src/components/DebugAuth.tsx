import React, { useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { useUserMovieList } from "../context/UserMovieListProvider";
import { useMutation } from "@apollo/client/react";
import { ADD_TO_LIST } from "../graphql/queries";

// Type for GraphQL mutation response
interface AddToListResponse {
  addToList: {
    tmdbId: number;
    status: string;
  };
}

export const DebugAuth: React.FC = () => {
  const { isAuthenticated, token, userId, user } = useAuth();
  const { items, getStatus } = useUserMovieList();
  const [testResult, setTestResult] = useState<string>("");

  const [addToList] = useMutation<AddToListResponse>(ADD_TO_LIST, {
    onCompleted: (data) => {
      setTestResult(`Success! Added movie: ${JSON.stringify(data)}`);
    },
    onError: (error: Error) => {
      setTestResult(`Error: ${error.message}`);
      console.error("Full error:", error);
    },
  });

  const testAddMovie = async () => {
    setTestResult("Testing...");
    try {
      const result = await addToList({
        variables: { tmdbId: 550, status: "WATCHED" },
      });
      console.log("Mutation result:", result);
    } catch (err) {
      console.error("Test failed:", err);
    }
  };

  const checkLocalStorage = () => {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const user = localStorage.getItem("user");

    console.log("=== LocalStorage Debug ===");
    console.log("Token:", token);
    console.log("UserId:", userId);
    console.log("User:", user);
    console.log("=========================");

    return { token, userId, user };
  };

  const testGraphQLQuery = async () => {
    const token = localStorage.getItem("token");

    const response = await fetch("http://localhost:3001/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        query: `
          query {
            myList {
              items {
                tmdbId
                status
              }
            }
          }
        `,
      }),
    });

    const data: { data: JSON } = await response.json();
    console.log("Direct GraphQL test result:", data);
    setTestResult(`Direct query result: ${JSON.stringify(data)}`);
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: 20,
        right: 20,
        background: "white",
        border: "2px solid red",
        padding: "20px",
        borderRadius: "8px",
        maxWidth: "400px",
        zIndex: 9999,
        fontSize: "12px",
        color: "black",
      }}
    >
      <h3 style={{ color: "red", margin: "0 0 10px 0" }}>🔍 Debug Panel</h3>

      <div style={{ marginBottom: "10px" }}>
        <strong>Auth State:</strong>
        <br />
        Authenticated: {isAuthenticated ? "Connected" : "Not connected"}
        <br />
        Token: {token ? `${token.substring(0, 20)}...` : "MISSING"}
        <br />
        UserId: {userId || "MISSING"}
        <br />
        User Email: {user?.email || "MISSING"}
      </div>

      <div style={{ marginBottom: "10px" }}>
        <strong>Movie List:</strong>
        <br />
        Items in cache: {items.length}
        <br />
        Movie 550 status: {JSON.stringify(getStatus("550"))}
      </div>

      <div style={{ marginBottom: "10px" }}>
        <strong>Test Result:</strong>
        <br />
        {testResult || "No test run yet"}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
        <button
          onClick={checkLocalStorage}
          style={{ padding: "5px", fontSize: "12px" }}
        >
          Check LocalStorage (Console)
        </button>
        <button
          onClick={testAddMovie}
          style={{ padding: "5px", fontSize: "12px" }}
        >
          Test Add Movie (Fight Club)
        </button>
        <button
          onClick={testGraphQLQuery}
          style={{ padding: "5px", fontSize: "12px" }}
        >
          Test Direct GraphQL
        </button>
      </div>
    </div>
  );
};
