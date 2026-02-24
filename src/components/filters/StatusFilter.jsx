import Select from "../form/Select";

const StatusFilter = ({
  value,
  onChange,
  options = ["All", "Active", "Inactive", "Pending"],
  className = "",
}) => {
  return (
    <Select
      value={value}
      options={options.map((option) => ({
        label: option === "All" ? "All Status" : option,
        value: option,
      }))}
      onChange={(e) => onChange(e.target.value)}
      className={`px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white ${className}`}
    >
      {/* {options.map((option) => (
        <option key={option} value={option}>
          {option === "All" ? "All Status" : option}
        </option>
      ))} */}
    </Select>
  );
};

export default StatusFilter;