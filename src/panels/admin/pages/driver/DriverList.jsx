import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PageMeta from "../../../../components/common/PageMeta";
import PageBreadcrumb from "../../../../components/common/PageBreadcrumb";
import ComponentCard from "../../../../components/common/ComponentCard";
import Badge from "../../../../components/ui/badge/Badge";
import PaginationControls from "../../../../components/common/PaginationControls";

// Import filters
import SearchFilter from "../../../../components/filters/SearchFilter";
import StatusFilter from "../../../../components/filters/StatusFilter";
import DateRangeFilter from "../../../../components/filters/DateRangeFilter";
import ResetFiltersButton from "../../../../components/filters/ResetFiltersButton";

// Import your custom table components
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
} from "../../../../components/ui/table";
import Button from "../../../../components/ui/button/Button";

// Sample data
const mockDrivers = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  name: `Driver ${i + 1}`,
  email: `driver${i + 1}@example.com`,
  role: ["Admin", "User", "Driver"][Math.floor(Math.random() * 3)],
  status: ["Active", "Inactive", "Pending"][Math.floor(Math.random() * 3)],
  joinDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0],
  // avatar: `/images/driver/driver-${(i % 10) + 17}.jpg`,
  avatar: `https://picsum.photos/150/150?random=${i + 1}`,
}));

const ITEMS_PER_PAGE = 10;

export default function DriverList() {
  const { page: pageParam } = useParams();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [currentPage, setCurrentPage] = useState(parseInt(pageParam) || 1);

  useEffect(() => {
    const pageNum = parseInt(pageParam) || 1;
    if (pageNum !== currentPage) setCurrentPage(pageNum);
  }, [pageParam]);

  useEffect(() => {
    if (currentPage !== parseInt(pageParam)) {
      navigate(`/admin/driver/list/${currentPage}`);
    }
  }, [currentPage, navigate, pageParam]);

  // Filtering
  const filteredDrivers = mockDrivers.filter((driver) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      driver.name.toLowerCase().includes(searchLower) ||
      driver.email.toLowerCase().includes(searchLower) ||
      driver.role.toLowerCase().includes(searchLower);

    const matchesStatus = statusFilter === "All" || driver.status === statusFilter;

    const driverDate = new Date(driver.joinDate);
    const fromDate = dateFrom ? new Date(dateFrom) : null;
    const toDate = dateTo ? new Date(dateTo) : null;

    const matchesDate =
      (!fromDate || driverDate >= fromDate) && (!toDate || driverDate <= toDate);

    return matchesSearch && matchesStatus && matchesDate;
  });

  const totalPages = Math.ceil(filteredDrivers.length / ITEMS_PER_PAGE);
  const paginatedDrivers = filteredDrivers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (page) => setCurrentPage(page);

  const handleReset = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setDateFrom("");
    setDateTo("");
    handlePageChange(1);
  };

  return (
    <>
      <PageMeta title="Driver List | Admin Dashboard" description="Manage and view all driver" />

      <PageBreadcrumb
        items={[
          { title: "Home", to: "/admin" },
          { title: "Driver List", to: "/admin/driver/list/1" },
        ]}
      />

      <ComponentCard title="All Drivers">
        {/* Filters */}
        <div className="flex flex-wrap items-center justify-end gap-4 flex-grow">
          <SearchFilter
            value={searchTerm}
            onChange={(value) => {
              setSearchTerm(value);
              handlePageChange(1);
            }}
            placeholder="Search by name, email, role..."
          />

          <StatusFilter
            value={statusFilter}
            options={["All", "Active", "Inactive", "Pending"]}
            onChange={(value) => {
              setStatusFilter(value);
              handlePageChange(1);
            }}
          />

          <DateRangeFilter
            from={dateFrom}
            to={dateTo}
            onFromChange={(value) => {
              setDateFrom(value);
              handlePageChange(1);
            }}
            onToChange={(value) => {
              setDateTo(value);
              handlePageChange(1);
            }}
          />

          <div className="">
            <ResetFiltersButton onClick={handleReset} />
          </div>
          <Button
            variant="primary"
            onClick={() => navigate("/admin/driver/add")}
          >
            Add New Driver
          </Button>

        </div>

        {/* Results Info */}
        <p className="mb-5 text-sm text-gray-600 dark:text-gray-400">
          Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
          {Math.min(currentPage * ITEMS_PER_PAGE, filteredDrivers.length)} of {filteredDrivers.length} drivers
        </p>

        {/* Table using your custom components */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
          <div className="max-w-full overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                <TableRow>
                  <TableCell
                    isHeader
                    className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                  >
                    Driver
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                  >
                    Email
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                  >
                    Role
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                  >
                    Status
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                  >
                    Join Date
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                  >
                    Actions
                  </TableCell>
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-gray-200 dark:divide-gray-700">
                {paginatedDrivers.map((driver) => ( 
                  <TableRow
                    key={driver.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    {/* Driver */}
                    <TableCell className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-full border border-gray-200 dark:border-gray-700">
                          <img
                            src={driver.avatar}
                            alt={driver.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {driver.name}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    {/* Email */}
                    <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                      {driver.email}  
                    </TableCell>

                    {/* Role */}
                    <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                      {driver.role}
                    </TableCell>

                    {/* Status */}
                    <TableCell className="px-6 py-4 whitespace-nowrap">
                      <Badge
                        size="sm"
                        color={
                          driver.status === "Active"
                            ? "success"
                            : driver.status === "Pending"
                            ? "warning"
                            : "error"
                        }
                      >
                        {driver.status} 
                      </Badge>
                    </TableCell>

                    {/* Join Date */}
                    <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                      {driver.joinDate}
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="px-6 py-4 whitespace-nowrap text-sm">
                      <button className="text-brand-600 hover:text-brand-700 mr-4 font-medium">
                        Edit
                      </button>
                      <button className="text-red-600 hover:text-red-700 font-medium">
                        Delete
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Pagination */}
        <div className="mt-6">
          <PaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      </ComponentCard>
    </>
  );
}