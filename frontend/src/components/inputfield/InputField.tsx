import { useState, useRef, useEffect } from "react";
import "./InputField.css";

interface InputFieldProps {
  value?: string;
  placeholder?: string;
  onChange: (value: string) => void;
  onBlur?: (value: string) => void;
  onFocus?: () => void;
  className?: string;
  type?: "text" | "email" | "password" | "number";
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  maxLength?: number;
}

const InputField = ({
  value = "",
  placeholder = "",
  onChange,
  onBlur,
  onFocus,
  className = "",
  type = "text",
  label,
  error,
  helperText,
  required = false,
  maxLength,
}: InputFieldProps) => {
  const [localValue, setLocalValue] = useState(value);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    onChange(newValue);
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (onBlur) {
      onBlur(localValue);
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
    if (onFocus) {
      onFocus();
    }
  };

  const hasError = Boolean(error);

  return (
    <div
      className={`input-field ${className} ${
        hasError ? "input-field--error" : ""
      }`}
    >
      {label && (
        <label className="input-field__label">
          {label}
          {required && <span className="input-field__required">*</span>}
        </label>
      )}

      <div
        className={`input-field__container ${
          isFocused ? "input-field__container--focused" : ""
        } ${hasError ? "input-field__container--error" : ""}`}
      >
        <input
          ref={inputRef}
          type={type}
          className="input-field__input"
          value={localValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onFocus={handleFocus}
          placeholder={placeholder}
          maxLength={maxLength}
          aria-invalid={hasError}
          aria-describedby={
            error ? "input-error" : helperText ? "input-helper" : undefined
          }
        />
      </div>

      <div className="input-field__feedback">
        {error ? (
          <div className="input-field__error-message" id="input-error">
            {error}
          </div>
        ) : helperText ? (
          <div className="input-field__helper-text" id="input-helper">
            {helperText}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default InputField;
