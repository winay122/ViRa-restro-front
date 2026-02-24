// src/components/form/input/Checkbox.jsx
import React from "react";

const Checkbox = ({
  id,
  name,
  label,
  checked,
  onChange,
  onBlur,
  className = "",
  disabled = false,
  error = false,      // from formik.touched && !!formik.errors
  hint = "",          // error message or hint
}) => {
  return (
    <div className="space-y-1">
      <label
        className={`flex items-center space-x-3 group cursor-pointer select-none ${
          disabled ? "cursor-not-allowed opacity-60" : ""
        }`}
        htmlFor={id}
      >
        <div className="relative w-5 h-5">
          <input
            id={id}
            name={name}
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            onBlur={onBlur}
            disabled={disabled}
            className={`
              w-5 h-5 appearance-none rounded-md border-2 transition-colors
              focus:outline-none focus:ring-3 focus:ring-brand-500/20
              ${error 
                ? "border-error-500 focus:border-error-300" 
                : "border-gray-300 dark:border-gray-700 focus:border-brand-300"
              }
              ${checked 
                ? "bg-brand-500 border-brand-500" 
                : "bg-white dark:bg-gray-900"
              }
              ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}
              ${className}
            `}
          />
          {/* Checkmark SVG */}
          {checked && (
            <svg
              className="absolute pointer-events-none top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M11.6666 3.5L5.24992 9.91667L2.33325 7"
                stroke="currentColor"
                strokeWidth="1.94437"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>

        {label && (
          <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
            {label}
          </span>
        )}
      </label>

      {/* Error / Hint Message */}
      {hint && (
        <p
          className={`ml-8 text-xs ${
            error
              ? "text-error-500"
              : "text-gray-500 dark:text-gray-400"
          }`}
        >
          {hint}
        </p>
      )}
    </div>
  );
};

export default Checkbox;