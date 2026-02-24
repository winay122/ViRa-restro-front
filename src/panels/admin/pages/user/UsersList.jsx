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
import { getAllUsers } from "../../services/userService";

const ITEMS_PER_PAGE = 10;

export default function UsersList() {
  const { page: pageParam } = useParams();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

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
      navigate(`/admin/user/list/${currentPage}`);
    }
  }, [currentPage, navigate, pageParam]);


  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        search: searchTerm,
        status: statusFilter === "All" ? "" : statusFilter,
        startDate: dateFrom,
        endDate: dateTo,
      };

      const response = await getAllUsers(params);

      if (response.success) {
        setUsers(response.data);
        setTotalUsers(response.meta.total);
        setTotalPages(response.meta.totalPages);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentPage, searchTerm, statusFilter, dateFrom, dateTo]);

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
      <PageMeta title="Users List | Admin Dashboard" description="Manage and view all users" />

      <PageBreadcrumb
        items={[
          { title: "Home", to: "/admin" },
          { title: "Users List", to: "/admin/user/list/1" },
        ]}
      />

      <ComponentCard title="All Users">
        {/* Filters */}
        <div className="flex flex-wrap items-center justify-end gap-4 flex-grow">
          <SearchFilter
            value={searchTerm}
            onChange={(value) => {
              setSearchTerm(value);
              handlePageChange(1);
            }}
            placeholder="Search"
          />

          <StatusFilter
            value={statusFilter}
            options={["All", "Verified", "Unverified"]}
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
            onClick={() => navigate("/admin/user/add")}
          >
            Add New User
          </Button>

        </div>

        {/* Results Info */}
        <p className="mb-5 text-sm text-gray-600 dark:text-gray-400">
          Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
          {Math.min(currentPage * ITEMS_PER_PAGE, totalUsers)} of {totalUsers} users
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
                    User
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                  >
                    Phone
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
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                      Loading users...
                    </TableCell>
                  </TableRow>
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                      No users found.
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => (
                    <TableRow
                      key={user._id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      {/* User */}
                      <TableCell className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-full border border-gray-200 dark:border-gray-700 bg-gray-100 flex items-center justify-center text-gray-500 font-medium">
                            {user.fullName ? user.fullName.charAt(0).toUpperCase() : "U"}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {user.fullName || "N/A"}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      {/* Phone */}
                      <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                        {user.countryCode} {user.phone}
                      </TableCell>

                      {/* Status */}
                      <TableCell className="px-6 py-4 whitespace-nowrap">
                        <Badge
                          size="sm"
                          color={user.isVerified ? "success" : "warning"}
                        >
                          {user.isVerified ? "Verified" : "Unverified"}
                        </Badge>
                      </TableCell>

                      {/* Join Date */}
                      <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="px-6 py-4 whitespace-nowrap text-sm">
                        <button className="text-brand-600 hover:text-brand-700 mr-4 font-medium" onClick={() => navigate(`/admin/user/edit/${user._id}`)}>
                          Edit
                        </button>
                        <button className="text-red-600 hover:text-red-700 font-medium">
                          Delete
                        </button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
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