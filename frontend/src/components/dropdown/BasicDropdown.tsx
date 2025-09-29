import { useState, useRef, useEffect } from "react";
import BasicButton from "../button/BasicButton";
import "./BasicDropdown.css";

interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface BasicDropdownProps {
  options: DropdownOption[];
  value?: string;
  placeholder?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

const BasicDropdown = ({
  options,
  value,
  placeholder = "Select an option...",
  onChange,
  disabled = false,
  className = "",
}: BasicDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((option) => option.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  };

  const handleOptionSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div
      ref={dropdownRef}
      className={`basic-dropdown ${className} ${
        disabled ? "basic-dropdown--disabled" : ""
      }`}
    >
      <BasicButton
        onClick={handleToggle}
        disabled={disabled}
        variant="primary"
        size="small"
        className={`basic-dropdown__trigger ${
          isOpen ? "basic-dropdown__trigger--open" : ""
        }`}
      >
        <span className="basic-dropdown__value">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <svg
          className={`basic-dropdown__arrow ${
            isOpen ? "basic-dropdown__arrow--open" : ""
          }`}
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
        >
          <path
            d="M3 4.5L6 7.5L9 4.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </BasicButton>

      {isOpen && (
        <div className="basic-dropdown__menu" role="listbox">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`basic-dropdown__option ${
                option.value === value ? "basic-dropdown__option--selected" : ""
              } ${option.disabled ? "basic-dropdown__option--disabled" : ""}`}
              onClick={() =>
                !option.disabled && handleOptionSelect(option.value)
              }
              disabled={option.disabled}
              role="option"
              aria-selected={option.value === value}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default BasicDropdown;
