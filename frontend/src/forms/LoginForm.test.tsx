import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import LoginForm from "./LoginForm";
import { useAuth } from "../context/AuthProvider";
import { useNavigate } from "react-router-dom";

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

describe("LoginForm - Basic Validation", () => {
  const loginMock = vi.fn();
  const navigateMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as Mock).mockReturnValue({ login: loginMock });
    (useNavigate as Mock).mockReturnValue(navigateMock);
  });

  const renderLoginForm = () => {
    return render(
      <BrowserRouter>
        <LoginForm />
      </BrowserRouter>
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

  it("shows error when credentials are wrong", () => {
    renderLoginForm();

    fillForm("wrong@example.com", "wrongpassword");

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    expect(screen.getByTestId("error-message")).toHaveTextContent(
      "Invalid email or password"
    );
    expect(loginMock).not.toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("shows error when email is wrong", () => {
    renderLoginForm();

    fillForm("wrong@example.com", "password123");

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    expect(screen.getByTestId("error-message")).toHaveTextContent(
      "Invalid email or password"
    );
    expect(loginMock).not.toHaveBeenCalled();
  });

  it("shows error when password is wrong", () => {
    renderLoginForm();

    fillForm("test@example.com", "wrongpassword");

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    expect(screen.getByTestId("error-message")).toHaveTextContent(
      "Invalid email or password"
    );
    expect(loginMock).not.toHaveBeenCalled();
  });

  it("successfully logs in with correct credentials", () => {
    renderLoginForm();

    fillForm("test@example.com", "password123");

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    expect(screen.queryByTestId("error-message")).not.toBeInTheDocument();
    expect(loginMock).toHaveBeenCalledWith("mock-jwt-token");
    expect(navigateMock).toHaveBeenCalledWith("/user");
  });

  it("clears error message when submitting form again", () => {
    renderLoginForm();

    // First attempt with wrong credentials
    fillForm("wrong@example.com", "wrongpassword");
    fireEvent.click(screen.getByRole("button", { name: /login/i }));
    expect(screen.getByTestId("error-message")).toBeInTheDocument();

    // Second attempt with correct credentials
    fillForm("test@example.com", "password123");
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    // Error should be cleared
    expect(screen.queryByTestId("error-message")).not.toBeInTheDocument();
    expect(loginMock).toHaveBeenCalled();
  });
});