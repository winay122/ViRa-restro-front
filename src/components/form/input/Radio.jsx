
const Radio = ({
  id,
  name,
  value,
  checked,
  label,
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
        htmlFor={id}
        className={`relative flex cursor-pointer select-none items-center gap-3 text-sm font-medium ${
          disabled
            ? "text-gray-300 dark:text-gray-600 cursor-not-allowed"
            : "text-gray-700 dark:text-gray-400"
        } ${className}`}
      >
        <input
          id={id}
          name={name}
          type="radio"
          value={value}
          checked={checked}
          onChange={() => !disabled && onChange(value)}
          onBlur={onBlur}
          className="sr-only" // Hide native radio, we use custom styling
          disabled={disabled}
        />

        {/* Custom Radio Circle */}
        <span
          className={`
            flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors
            ${error 
              ? "border-error-500" 
              : checked 
                ? "border-brand-500 bg-brand-500" 
                : "border-gray-300 dark:border-gray-700"
            }
            ${disabled ? "opacity-60" : ""}
          `}
        >
          <span
            className={`
              h-2 w-2 rounded-full bg-white transition-opacity
              ${checked ? "opacity-100" : "opacity-0"}
            `}
          />
        </span>

        {label && <span>{label}</span>}
      </label>

      {/* Error / Hint Message */}
      {hint && (
        <p
          className={`ml-8 text-xs ${
            error ? "text-error-500" : "text-gray-500 dark:text-gray-400"
          }`}
        >
          {hint}
        </p>
      )}
    </div>
  );
};

export default Radio;