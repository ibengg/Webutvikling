import { describe, expect, it } from "vitest";
import { GET_POPULAR_MOVIES, SEARCH_MOVIES, ADD_TO_LIST } from "./queries";

describe("GraphQL Queries Structure Tests", () => {
  it("should have GET_POPULAR_MOVIES query defined", () => {
    expect(GET_POPULAR_MOVIES).toBeDefined();
    const queryString = GET_POPULAR_MOVIES.loc?.source.body || "";
    expect(queryString).toContain("popularMovies");
    expect(queryString).toContain("page");
    expect(queryString).toContain("total_pages");
    expect(queryString).toContain("results");
  });

  it("should have SEARCH_MOVIES query defined", () => {
    expect(SEARCH_MOVIES).toBeDefined();
    const queryString = SEARCH_MOVIES.loc?.source.body || "";
    expect(queryString).toContain("searchMovies");
    expect(queryString).toContain("query: String!");
  });

  it("should have ADD_TO_LIST mutation defined", () => {
    expect(ADD_TO_LIST).toBeDefined();
    const queryString = ADD_TO_LIST.loc?.source.body || "";
    expect(queryString).toContain("mutation");
    expect(queryString).toContain("addToList");
    expect(queryString).toContain("tmdbId");
    expect(queryString).toContain("status");
  });
});