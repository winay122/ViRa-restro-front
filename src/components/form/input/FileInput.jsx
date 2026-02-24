// src/components/form/input/FileInput.jsx
import React from "react";

const FileInput = ({
  id,
  name,
  accept = "image/*",
  onChange,
  onBlur,
  className = "",
  disabled = false,
  error = false,      // from formik.touched && !!formik.errors
  success = false,
  hint = "",          // error message or hint
}) => {
  let inputClasses = `h-11 w-full overflow-hidden rounded-lg border text-sm text-gray-500 shadow-theme-xs transition-colors file:mr-5 file:cursor-pointer file:rounded-l-lg file:border-0 file:border-r file:border-solid file:border-gray-200 file:bg-gray-50 file:py-3 file:pl-3.5 file:pr-3 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-100 focus:outline-none focus:ring-3 dark:file:border-gray-800 dark:file:bg-white/[0.03] dark:file:text-gray-400 ${className}`;

  if (disabled) {
    inputClasses += " opacity-40 cursor-not-allowed bg-gray-100 dark:bg-gray-800";
  } else if (error) {
    inputClasses += " border-error-500 focus:border-error-300 focus:ring-error-500/20 dark:border-error-500 dark:focus:border-error-800";
  } else if (success) {
    inputClasses += " border-success-500 focus:border-success-300 focus:ring-success-500/20 dark:border-success-500 dark:focus:border-success-800";
  } else {
    inputClasses += " border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:focus:border-brand-800";
  }

  return (
    <div>
      <div className="relative">
        <input
          type="file"
          id={id}
          name={name}
          accept={accept}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          className={inputClasses}
        />
      </div>

      {/* Error / Hint Message */}
      {hint && (
        <p
          className={`mt-1.5 text-xs ${
            error
              ? "text-error-500"
              : success
              ? "text-success-500"
              : "text-gray-500 dark:text-gray-400"
          }`}
        >
          {hint}
        </p>
      )}
    </div>
  );
};

export default FileInput;