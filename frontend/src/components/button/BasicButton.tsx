import React from "react";
import "./BasicButton.css";

export interface BasicButtonProps {
  children: React.ReactNode;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onKeyDown?: (event: React.KeyboardEvent<HTMLButtonElement>) => void;
  variant?: "primary" | "secondary" | "danger" | "success";
  size?: "small" | "medium" | "large";
  disabled?: boolean;
  className?: string;
}

export const BasicButton = ({
  children,
  onClick,
  onKeyDown,
  variant = "primary",
  size = "medium",
  disabled = false,
  className = "",
}: BasicButtonProps) => {
  return (
    <button
      tabIndex={0}
      className={`basic-button basic-button--${variant} basic-button--${size} ${className}`.trim()}
      onClick={onClick}
      onKeyDown={onKeyDown}
      disabled={disabled}
      type="button"
    >
      {children}
    </button>
  );
};

export default BasicButton;
