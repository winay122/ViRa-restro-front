import { Link } from "react-router-dom";

const PageBreadcrumb = ({ items }) => {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      {/* Page Title - uses the last item's title */}
      <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90">
        {items[items.length - 1].title}
      </h2>

      {/* Breadcrumb Navigation */}
      <nav aria-label="breadcrumb">
        <ol className="flex items-center gap-1.5">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;

            return (
              <li key={index} className="flex items-center gap-1.5">
                {index > 0 && (
                  <svg
                    className="stroke-current text-gray-500 dark:text-gray-400"
                    width="17"
                    height="16"
                    viewBox="0 0 17 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M6.0765 12.667L10.2432 8.50033L6.0765 4.33366"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}

                {isLast ? (
                  // Current page (not clickable)
                  <span
                    className="text-sm font-medium text-gray-800 dark:text-white/90"
                    aria-current="page"
                  >
                    {item.title}
                  </span>
                ) : (
                  // Clickable link
                  <Link
                    to={item.to}
                    className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                  >
                    {item.title}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
};

export default PageBreadcrumb;