import Button from "../ui/button/Button";

const ResetFiltersButton = ({ onClick, className = "" }) => {
  return (
    <Button
      onClick={onClick}
      // className={`px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors text-gray-800 dark:text-white font-medium ${className}`}
      variant="outline"
       className={`rounded-lg ${className}`}
    >
      Reset Filters
    </Button>
  );
};

export default ResetFiltersButton;