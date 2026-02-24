const Select = ({
  id,
  name,
  options = [],
  placeholder = "Select an option",
  value,
  onChange,
  onBlur,
  className = "",
  disabled = false,
  error = false,
  hint = "",
}) => {
  return (
    <div className="space-y-1">
      {/* Wrapper for positioning arrow */}
      <div className="relative">
        <select
          id={id}
          name={name}
          value={value || ""}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          className={`
            h-11 w-full appearance-none rounded-lg border px-4 py-2.5 pr-10 text-sm shadow-theme-xs
            transition-colors focus:outline-none focus:ring-3 bg-transparent
            ${error
              ? "border-error-500 focus:border-error-300 focus:ring-error-500/20 dark:border-error-500"
              : "border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:focus:border-brand-800"
            }
            ${disabled 
              ? "bg-gray-100 text-gray-500 cursor-not-allowed dark:bg-gray-800 dark:text-gray-400"
              : "text-gray-800 dark:text-white/90"
            }
            ${value ? "" : "text-gray-400 dark:text-gray-400"}
            ${className}
          `}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="text-gray-700 dark:bg-gray-900 dark:text-gray-300"
            >
              {option.label}
            </option>
          ))}
        </select>

        {/* Custom Down Arrow Icon */}
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
          <svg
            className="h-5 w-5 text-gray-400 dark:text-gray-500"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      </div>

      {/* Error / Hint Message */}
      {hint && (
        <p
          className={`mt-1.5 text-xs ${
            error ? "text-error-500" : "text-gray-500 dark:text-gray-400"
          }`}
        >
          {hint}
        </p>
      )}
    </div>
  );
};

export default Select;