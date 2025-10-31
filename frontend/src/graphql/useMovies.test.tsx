import { describe, expect, it } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing/react";
import React from "react";
import { usePopularMovies } from "../hooks/useMovies";
import { GET_POPULAR_MOVIES } from "./queries";

const mocks = [
    {
      request: {
        query: GET_POPULAR_MOVIES,
        variables: { page: 1 },
      },
      result: {
        data: {
          popularMovies: {
            page: 1,
            total_pages: 10,
            total_results: 200,
            results: [
              {
                id: 1,
                title: "The Matrix",
                release_date: "1999-03-31",
                poster_path: "/path.jpg",
                vote_average: 8.7,
              },
            ],
          },
        },
      },
    },
  ];
  
  describe("usePopularMovies hook", () => {
    it("should return movie data", async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MockedProvider mocks={mocks}>
          {children}
        </MockedProvider>
      );
  
      const { result } = renderHook(() => usePopularMovies(1), { wrapper });
  
      // Initially loading = true
      expect(result.current.loading).toBe(true);
  
      // Wait for the query to resolve
      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });
  
      //assert data
      expect(result.current.movies).toHaveLength(1);
      expect(result.current.movies[0].title).toBe("The Matrix");
      expect(result.current.totalPages).toBe(10);
    });
  
    it("should handle errors", async () => {
      const errorMocks = [
        {
          request: {
            query: GET_POPULAR_MOVIES,
            variables: { page: 1 },
          },
          error: new Error("Failed to fetch"),
        },
      ];
  
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MockedProvider mocks={errorMocks} >
          {children}
        </MockedProvider>
      );
  
      const { result } = renderHook(() => usePopularMovies(1), { wrapper });
  
      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });
  
      expect(result.current.error).toBeDefined();
      expect(result.current.movies).toEqual([]);
    });
  });
