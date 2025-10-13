import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import RegisterForm from "./RegisterForm";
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

describe("RegisterForm - Password Validation", () => {
  const loginMock = vi.fn();
  const navigateMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as Mock).mockReturnValue({ login: loginMock });
    (useNavigate as Mock).mockReturnValue(navigateMock);
  });

  const fillForm = (name: string, email: string, password: string, confirmPassword: string) => {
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
      </BrowserRouter>
    );
  };

  it("renders register form with all required fields", () => {
    renderRegisterForm();

    expect(screen.getByLabelText(/^name$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /register/i })).toBeInTheDocument();
  });

  it("shows error when password is less than 8 characters", () => {
    renderRegisterForm();

    fillForm("Test User", "test@example.com", "Pass1!", "Pass1!");

    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    expect(screen.getByTestId("error-message")).toHaveTextContent(
      "Password must be at least 8 characters long"
    );
    expect(loginMock).not.toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("shows error when password has no uppercase letter", () => {
    renderRegisterForm();

    fillForm("Test User", "test@example.com", "password1!", "password1!");

    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    expect(screen.getByTestId("error-message")).toHaveTextContent(
      "Password must contain at least one uppercase letter"
    );
    expect(loginMock).not.toHaveBeenCalled();
  });

  it("shows error when password has no lowercase letter", () => {
    renderRegisterForm();

    fillForm("Test User", "test@example.com", "PASSWORD1!", "PASSWORD1!");

    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    expect(screen.getByTestId("error-message")).toHaveTextContent(
      "Password must contain at least one lowercase letter"
    );
    expect(loginMock).not.toHaveBeenCalled();
  });

  it("shows error when password has no number or special character", () => {
    renderRegisterForm();

    fillForm("Test User", "test@example.com", "Password", "Password");

    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    expect(screen.getByTestId("error-message")).toHaveTextContent(
      "Password must contain at least one number or special character"
    );
    expect(loginMock).not.toHaveBeenCalled();
  });

  it("shows error when passwords do not match", () => {
    renderRegisterForm();

    fillForm("Test User", "test@example.com", "Password1!", "Password2!");

    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    expect(screen.getByTestId("error-message")).toHaveTextContent(
      "Passwords do not match"
    );
    expect(loginMock).not.toHaveBeenCalled();
  });

  it("accepts valid password with number", () => {
    renderRegisterForm();

    fillForm("Test User", "test@example.com", "Password1", "Password1");

    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    expect(screen.queryByTestId("error-message")).not.toBeInTheDocument();
    expect(loginMock).toHaveBeenCalled();
    expect(navigateMock).toHaveBeenCalledWith("/user");
  });

  it("accepts valid password with special character", () => {
    renderRegisterForm();

    fillForm("Test User", "test@example.com", "Password!", "Password!");

    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    expect(screen.queryByTestId("error-message")).not.toBeInTheDocument();
    expect(loginMock).toHaveBeenCalled();
    expect(navigateMock).toHaveBeenCalledWith("/user");
  });

  it("accepts valid password with both number and special character", () => {
    renderRegisterForm();

    fillForm("Test User", "test@example.com", "Password1!", "Password1!");

    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    expect(screen.queryByTestId("error-message")).not.toBeInTheDocument();
    expect(loginMock).toHaveBeenCalled();
    expect(navigateMock).toHaveBeenCalledWith("/user");
  });
});