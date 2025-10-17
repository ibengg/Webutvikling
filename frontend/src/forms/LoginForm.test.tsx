import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import LoginForm from "./LoginForm";
import { useAuth } from "../context/AuthProvider";
import { useNavigate } from "react-router-dom";
import { api } from "../graphql/api";

// Mock the auth context
vi.mock("../context/AuthProvider", () => ({
  useAuth: vi.fn(),
}));

// Mock react-router-dom
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = (await importOriginal()) as object;
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

// Mock the GraphQL API
vi.mock("../graphql/api", () => ({
  api: {
    login: vi.fn(),
  },
}));

describe("LoginForm - Backend Integration", () => {
  const loginMock = vi.fn();
  const setUserMock = vi.fn();
  const navigateMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as Mock).mockReturnValue({
      login: loginMock,
      setUser: setUserMock,
    });
    (useNavigate as Mock).mockReturnValue(navigateMock);
  });

  const renderLoginForm = () => {
    return render(
      <BrowserRouter>
        <LoginForm />
      </BrowserRouter>,
    );
  };

  const fillForm = (email: string, password: string) => {
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: email },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: password },
    });
  };

  it("renders login form with all fields", () => {
    renderLoginForm();

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
    expect(screen.getByText(/new user/i)).toBeInTheDocument();
  });

  it("shows error when API returns invalid credentials", async () => {
    // Mock API to reject with error
    (api.login as Mock).mockRejectedValue(
      new Error("Invalid email or password"),
    );

    renderLoginForm();
    fillForm("wrong@example.com", "wrongpassword");

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => {
      expect(screen.getByTestId("error-message")).toHaveTextContent(
        "Invalid email or password",
      );
    });

    expect(api.login).toHaveBeenCalledWith({
      email: "wrong@example.com",
      password: "wrongpassword",
    });
    expect(loginMock).not.toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("shows error when API returns incomplete response", async () => {
    // Mock API to return incomplete data (missing user)
    (api.login as Mock).mockResolvedValue({
      token: "mock-jwt-token",
      // user is missing
    });

    renderLoginForm();
    fillForm("test@example.com", "password123");

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => {
      expect(screen.getByTestId("error-message")).toHaveTextContent(
        "Invalid response from server",
      );
    });

    expect(loginMock).not.toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("successfully logs in with correct credentials", async () => {
    const mockUser = {
      id: "user-123",
      email: "test@example.com",
      name: "Test User",
    };

    // Mock successful API response
    (api.login as Mock).mockResolvedValue({
      token: "mock-jwt-token",
      user: mockUser,
    });

    renderLoginForm();
    fillForm("test@example.com", "password123");

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith("mock-jwt-token", "user-123");
    });

    expect(api.login).toHaveBeenCalledWith({
      email: "test@example.com",
      password: "password123",
    });
    expect(setUserMock).toHaveBeenCalledWith(mockUser);
    expect(navigateMock).toHaveBeenCalledWith("/user");
    expect(screen.queryByTestId("error-message")).not.toBeInTheDocument();
  });

  it("shows loading state during login", async () => {
    // Mock API with a delay
    (api.login as Mock).mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                token: "mock-jwt-token",
                user: { id: "user-123", email: "test@example.com" },
              }),
            100,
          ),
        ),
    );

    renderLoginForm();
    fillForm("test@example.com", "password123");

    const submitButton = screen.getByRole("button", { name: /login/i });
    fireEvent.click(submitButton);

    // Check loading state
    expect(
      screen.getByRole("button", { name: /logging in/i }),
    ).toBeInTheDocument();
    expect(submitButton).toBeDisabled();

    // Check that inputs are disabled during loading
    expect(screen.getByLabelText(/email/i)).toBeDisabled();
    expect(screen.getByLabelText(/password/i)).toBeDisabled();

    // Wait for login to complete
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /login/i }),
      ).toBeInTheDocument();
    });

    expect(submitButton).not.toBeDisabled();
  });

  it("handles network errors gracefully", async () => {
    // Mock network error
    (api.login as Mock).mockRejectedValue(new Error("Network error"));

    renderLoginForm();
    fillForm("test@example.com", "password123");

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => {
      expect(screen.getByTestId("error-message")).toHaveTextContent(
        "Network error",
      );
    });

    expect(loginMock).not.toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("handles generic errors gracefully", async () => {
    // Mock non-Error rejection
    (api.login as Mock).mockRejectedValue("Something went wrong");

    renderLoginForm();
    fillForm("test@example.com", "password123");

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => {
      expect(screen.getByTestId("error-message")).toHaveTextContent(
        "Login failed",
      );
    });

    expect(loginMock).not.toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("clears error message when submitting form again", async () => {
    // First attempt - mock failure
    (api.login as Mock).mockRejectedValue(
      new Error("Invalid email or password"),
    );

    renderLoginForm();
    fillForm("wrong@example.com", "wrongpassword");
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => {
      expect(screen.getByTestId("error-message")).toBeInTheDocument();
    });

    // Second attempt - mock success
    (api.login as Mock).mockResolvedValue({
      token: "mock-jwt-token",
      user: { id: "user-123", email: "test@example.com" },
    });

    fillForm("test@example.com", "password123");
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    // Error should be cleared immediately on new submission
    await waitFor(() => {
      expect(screen.queryByTestId("error-message")).not.toBeInTheDocument();
    });

    expect(loginMock).toHaveBeenCalled();
  });

  it("prevents multiple submissions while loading", async () => {
    // Mock slow API response
    (api.login as Mock).mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                token: "mock-jwt-token",
                user: { id: "user-123", email: "test@example.com" },
              }),
            500,
          ),
        ),
    );

    renderLoginForm();
    fillForm("test@example.com", "password123");

    const submitButton = screen.getByRole("button", { name: /login/i });

    // Click multiple times
    fireEvent.click(submitButton);
    fireEvent.click(submitButton);
    fireEvent.click(submitButton);

    // Should only call API once
    expect(api.login).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalled();
    });
  });
});
