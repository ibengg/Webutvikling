import React, { useRef } from "react";
import "./SearchField.css";

interface SearchFieldProps {
  value?: string;
  placeholder?: string;
  onChange: (value: string) => void;
  onSearch?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  showClearButton?: boolean;
  loading?: boolean;
}

const SearchField = ({
  value = "",
  placeholder = "Search...",
  onChange,
  onSearch,
  disabled = false,
  className = "",
  showClearButton = true,
  loading = false,
}: SearchFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = () => {
    onChange("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && onSearch) {
      onSearch(value);
    }
  };

  return (
    <div
      className={`search-field ${className} ${
        disabled ? "search-field--disabled" : ""
      }`}
    >
      <div className="search-field__container">
        {/* Search icon / Loading spinner conditional rendering */}
        {loading ? (
          // ✅ RENDER SPINNER WHEN LOADING
          <div className="search-field__spinner">
            {/* You'll need to define the 'spinner' class in CSS */}
            <svg className="spinner" viewBox="0 0 50 50">
              <circle
                className="path"
                cx="25"
                cy="25"
                r="20"
                fill="none"
                strokeWidth="5"
              ></circle>
            </svg>
          </div>
        ) : (
          // 🛑 EXISTING SEARCH ICON
          <svg
            className="search-field__icon"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
          >
            <path
              d="M7 12C9.76142 12 12 9.76142 12 7C12 4.23858 9.76142 2 7 2C4.23858 2 2 4.23858 2 7C2 9.76142 4.23858 12 7 12Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M14 14L10.5 10.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          className="search-field__input"
          data-testid="search-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
        />

        {/* Clear button */}
        {showClearButton && value && !disabled && (
          <button
            type="button"
            className="search-field__clear"
            onClick={handleClear}
            aria-label="Clear search"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M3.5 3.5L10.5 10.5M10.5 3.5L3.5 10.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchField;
