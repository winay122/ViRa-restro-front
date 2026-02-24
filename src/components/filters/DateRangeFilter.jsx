const DateRangeFilter = ({
  from,
  to,
  onFromChange,
  onToChange,
  className = "",
}) => {
  return (
    <div className={`flex gap-2 ${className}`}>
      <input
        type="date"
        value={from}
        onChange={(e) => onFromChange(e.target.value)}
        className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
      />
      <input
        type="date"
        value={to}
        onChange={(e) => onToChange(e.target.value)}
        className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
      />
    </div>
  );
};

export default DateRangeFilter;