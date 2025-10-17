import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import RegisterForm from "./RegisterForm";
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
    register: vi.fn(),
  },
}));

describe("RegisterForm - Backend Integration & Password Validation", () => {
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

  const fillForm = (
    name: string,
    email: string,
    password: string,
    confirmPassword: string,
  ) => {
    fireEvent.change(screen.getByLabelText(/^name$/i), {
      target: { value: name },
    });
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: email },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: password },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: confirmPassword },
    });
  };

  const renderRegisterForm = () => {
    return render(
      <BrowserRouter>
        <RegisterForm />
      </BrowserRouter>,
    );
  };

  describe("Form Rendering", () => {
    it("renders register form with all required fields", () => {
      renderRegisterForm();

      expect(screen.getByLabelText(/^name$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /register/i }),
      ).toBeInTheDocument();

      // Check password requirements are displayed
      expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/one uppercase letter/i)).toBeInTheDocument();
      expect(screen.getByText(/one lowercase letter/i)).toBeInTheDocument();
      expect(
        screen.getByText(/one number or special character/i),
      ).toBeInTheDocument();
    });
  });

  describe("Client-side Password Validation", () => {
    it("shows error when password is less than 8 characters", async () => {
      renderRegisterForm();

      fillForm("Test User", "test@example.com", "Pass1!", "Pass1!");

      fireEvent.click(screen.getByRole("button", { name: /register/i }));

      await waitFor(() => {
        expect(screen.getByTestId("error-message")).toHaveTextContent(
          "Password must be at least 8 characters long",
        );
      });

      expect(api.register).not.toHaveBeenCalled();
      expect(loginMock).not.toHaveBeenCalled();
      expect(navigateMock).not.toHaveBeenCalled();
    });

    it("shows error when password has no uppercase letter", async () => {
      renderRegisterForm();

      fillForm("Test User", "test@example.com", "password1!", "password1!");

      fireEvent.click(screen.getByRole("button", { name: /register/i }));

      await waitFor(() => {
        expect(screen.getByTestId("error-message")).toHaveTextContent(
          "Password must contain at least one uppercase letter",
        );
      });

      expect(api.register).not.toHaveBeenCalled();
      expect(loginMock).not.toHaveBeenCalled();
    });

    it("shows error when password has no lowercase letter", async () => {
      renderRegisterForm();

      fillForm("Test User", "test@example.com", "PASSWORD1!", "PASSWORD1!");

      fireEvent.click(screen.getByRole("button", { name: /register/i }));

      await waitFor(() => {
        expect(screen.getByTestId("error-message")).toHaveTextContent(
          "Password must contain at least one lowercase letter",
        );
      });

      expect(api.register).not.toHaveBeenCalled();
      expect(loginMock).not.toHaveBeenCalled();
    });

    it("shows error when password has no number or special character", async () => {
      renderRegisterForm();

      fillForm("Test User", "test@example.com", "Password", "Password");

      fireEvent.click(screen.getByRole("button", { name: /register/i }));

      await waitFor(() => {
        expect(screen.getByTestId("error-message")).toHaveTextContent(
          "Password must contain at least one number or special character",
        );
      });

      expect(api.register).not.toHaveBeenCalled();
      expect(loginMock).not.toHaveBeenCalled();
    });

    it("shows error when passwords do not match", async () => {
      renderRegisterForm();

      fillForm("Test User", "test@example.com", "Password1!", "Password2!");

      fireEvent.click(screen.getByRole("button", { name: /register/i }));

      await waitFor(() => {
        expect(screen.getByTestId("error-message")).toHaveTextContent(
          "Passwords do not match",
        );
      });

      expect(api.register).not.toHaveBeenCalled();
      expect(loginMock).not.toHaveBeenCalled();
    });
  });

  describe("Successful Registration", () => {
    const mockUser = {
      id: "user-123",
      email: "test@example.com",
      name: "Test User",
    };

    beforeEach(() => {
      // Mock successful API response
      (api.register as Mock).mockResolvedValue({
        token: "mock-jwt-token",
        user: mockUser,
      });
    });

    it("accepts valid password with number", async () => {
      renderRegisterForm();

      fillForm("Test User", "test@example.com", "Password1", "Password1");

      fireEvent.click(screen.getByRole("button", { name: /register/i }));

      await waitFor(() => {
        expect(loginMock).toHaveBeenCalledWith("mock-jwt-token", "user-123");
      });

      expect(api.register).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "Password1",
        name: "Test User",
      });
      expect(setUserMock).toHaveBeenCalledWith(mockUser);
      expect(navigateMock).toHaveBeenCalledWith("/user");
      expect(screen.queryByTestId("error-message")).not.toBeInTheDocument();
    });

    it("accepts valid password with special character", async () => {
      renderRegisterForm();

      fillForm("Test User", "test@example.com", "Password!", "Password!");

      fireEvent.click(screen.getByRole("button", { name: /register/i }));

      await waitFor(() => {
        expect(loginMock).toHaveBeenCalledWith("mock-jwt-token", "user-123");
      });

      expect(api.register).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "Password!",
        name: "Test User",
      });
      expect(setUserMock).toHaveBeenCalledWith(mockUser);
      expect(navigateMock).toHaveBeenCalledWith("/user");
      expect(screen.queryByTestId("error-message")).not.toBeInTheDocument();
    });

    it("accepts valid password with both number and special character", async () => {
      renderRegisterForm();

      fillForm("Test User", "test@example.com", "Password1!", "Password1!");

      fireEvent.click(screen.getByRole("button", { name: /register/i }));

      await waitFor(() => {
        expect(loginMock).toHaveBeenCalledWith("mock-jwt-token", "user-123");
      });

      expect(api.register).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "Password1!",
        name: "Test User",
      });
      expect(setUserMock).toHaveBeenCalledWith(mockUser);
      expect(navigateMock).toHaveBeenCalledWith("/user");
      expect(screen.queryByTestId("error-message")).not.toBeInTheDocument();
    });
  });

  describe("API Error Handling", () => {
    it("shows error when email already exists", async () => {
      // Mock API to return email exists error
      (api.register as Mock).mockRejectedValue(
        new Error("Email already exists"),
      );

      renderRegisterForm();
      fillForm("Test User", "existing@example.com", "Password1!", "Password1!");

      fireEvent.click(screen.getByRole("button", { name: /register/i }));

      await waitFor(() => {
        expect(screen.getByTestId("error-message")).toHaveTextContent(
          "Email already exists",
        );
      });

      expect(api.register).toHaveBeenCalledWith({
        email: "existing@example.com",
        password: "Password1!",
        name: "Test User",
      });
      expect(loginMock).not.toHaveBeenCalled();
      expect(navigateMock).not.toHaveBeenCalled();
    });

    it("shows generic error for non-Error rejections", async () => {
      // Mock non-Error rejection
      (api.register as Mock).mockRejectedValue("Unknown error");

      renderRegisterForm();
      fillForm("Test User", "test@example.com", "Password1!", "Password1!");

      fireEvent.click(screen.getByRole("button", { name: /register/i }));

      await waitFor(() => {
        expect(screen.getByTestId("error-message")).toHaveTextContent(
          "Registration failed",
        );
      });

      expect(loginMock).not.toHaveBeenCalled();
      expect(navigateMock).not.toHaveBeenCalled();
    });

    it("handles network errors gracefully", async () => {
      // Mock network error
      (api.register as Mock).mockRejectedValue(
        new Error("Network error: Unable to connect to server"),
      );

      renderRegisterForm();
      fillForm("Test User", "test@example.com", "Password1!", "Password1!");

      fireEvent.click(screen.getByRole("button", { name: /register/i }));

      await waitFor(() => {
        expect(screen.getByTestId("error-message")).toHaveTextContent(
          "Network error: Unable to connect to server",
        );
      });

      expect(loginMock).not.toHaveBeenCalled();
      expect(navigateMock).not.toHaveBeenCalled();
    });
  });

  describe("Error Clearing", () => {
    it("clears client-side validation error when correcting input", async () => {
      renderRegisterForm();

      // First attempt with short password
      fillForm("Test User", "test@example.com", "Pass1!", "Pass1!");
      fireEvent.click(screen.getByRole("button", { name: /register/i }));

      await waitFor(() => {
        expect(screen.getByTestId("error-message")).toHaveTextContent(
          "Password must be at least 8 characters long",
        );
      });

      // Mock successful API response for second attempt
      (api.register as Mock).mockResolvedValue({
        token: "mock-jwt-token",
        user: { id: "user-123", email: "test@example.com", name: "Test User" },
      });

      // Second attempt with valid password
      fillForm("Test User", "test@example.com", "Password1!", "Password1!");
      fireEvent.click(screen.getByRole("button", { name: /register/i }));

      // Error should be cleared immediately
      await waitFor(() => {
        expect(screen.queryByTestId("error-message")).not.toBeInTheDocument();
      });

      expect(loginMock).toHaveBeenCalled();
    });

    it("clears API error when resubmitting", async () => {
      // First attempt - mock API failure
      (api.register as Mock).mockRejectedValue(
        new Error("Email already exists"),
      );

      renderRegisterForm();
      fillForm("Test User", "existing@example.com", "Password1!", "Password1!");
      fireEvent.click(screen.getByRole("button", { name: /register/i }));

      await waitFor(() => {
        expect(screen.getByTestId("error-message")).toHaveTextContent(
          "Email already exists",
        );
      });

      // Second attempt - mock success
      (api.register as Mock).mockResolvedValue({
        token: "mock-jwt-token",
        user: {
          id: "user-123",
          email: "newuser@example.com",
          name: "Test User",
        },
      });

      fillForm("Test User", "newuser@example.com", "Password1!", "Password1!");
      fireEvent.click(screen.getByRole("button", { name: /register/i }));

      // Error should be cleared
      await waitFor(() => {
        expect(screen.queryByTestId("error-message")).not.toBeInTheDocument();
      });

      expect(loginMock).toHaveBeenCalled();
    });
  });
});
