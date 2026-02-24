// src/panels/admin/pages/CmsPagesList.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import PageMeta from "../../../../../components/common/PageMeta";
import PageBreadcrumb from "../../../../../components/common/PageBreadcrumb";
import ComponentCard from "../../../../../components/common/ComponentCard";
import Badge from "../../../../../components/ui/badge/Badge";
import Button from "../../../../../components/ui/button/Button";
import PaginationControls from "../../../../../components/common/PaginationControls";   

import SearchFilter from "../../../../../components/filters/SearchFilter";
import StatusFilter from "../../../../../components/filters/StatusFilter";
import DateRangeFilter from "../../../../../components/filters/DateRangeFilter";
import ResetFiltersButton from "../../../../../components/filters/ResetFiltersButton";

import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
} from "../../../../../components/ui/table";

import api from "../../../../../utils/axios";
import Swal from "sweetalert2";
import { SWAL_SETTINGS } from "../../../../../utils/Constants";
import { getAllCmsPages, deleteCmsPage, updatePageStatus } from "../../../services/cmsService";

const ITEMS_PER_PAGE = 10;

export default function CmsPagesList() {
  const { page: pageParam } = useParams();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [currentPage, setCurrentPage] = useState(parseInt(pageParam) || 1);
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);

  // Sync URL page param
  useEffect(() => {
    const pageNum = parseInt(pageParam) || 1;
    if (pageNum !== currentPage) setCurrentPage(pageNum);
  }, [pageParam]);

  useEffect(() => {
    if (currentPage !== parseInt(pageParam)) {
      navigate(`/admin/cms/page/list/${currentPage}`);
    }
  }, [currentPage, navigate, pageParam]);

  // Fetch pages from API
  const fetchPages = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        search: searchTerm,
        status: statusFilter !== "All" ? statusFilter.toLowerCase() : "",
        fromDate: dateFrom,
        toDate: dateTo,
      };
      
      const response = await getAllCmsPages(params);
      if (response.success) {
        setPages(response.data || []); 
        // Assuming API returns { pages: [], totalPages: 5, totalItems: 50 }
        // Adjust based on actual API response structure
        setTotalPages(response.totalPages || 1); 
      }
    } catch (error) {
      console.error("Failed to fetch CMS pages:", error);
      Swal.fire({
        icon: "error",
        text: "Failed to fetch pages",
        ...SWAL_SETTINGS,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPages();
  }, [currentPage, searchTerm, statusFilter, dateFrom, dateTo]);

  const handlePageChange = (page) => setCurrentPage(page);

  const handleReset = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setDateFrom("");
    setDateTo("");
    handlePageChange(1);
  };

  const handleStatusToggle = async (id, currentStatus, title) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    
    try {
      const response = await updatePageStatus(id, newStatus);
      if (response.success) {
        Swal.fire({ 
          icon: "success", 
          text: `"${title}" is now ${newStatus}`, 
          ...SWAL_SETTINGS 
        });
        fetchPages(); // Refresh list
      }
    } catch (error) {
      Swal.fire({ 
        icon: "error", 
        text: error.message || "Failed to update status", 
        ...SWAL_SETTINGS 
      });
    }
  };

  const handleDelete = (id, title) => {
    Swal.fire({
      title: "Delete Page?",
      text: `Delete "${title}" permanently?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await deleteCmsPage(id);
          if (response.success) {
             Swal.fire({ icon: "success", text: "Page deleted!", ...SWAL_SETTINGS });
             fetchPages(); // Refresh list
          }
        } catch (error) {
           Swal.fire({ icon: "error", text: "Failed to delete page", ...SWAL_SETTINGS });
        }
      }
    });
  };

  return (
    <>
      <PageMeta title="CMS Pages | Admin Dashboard" description="Manage all CMS pages" />

      <PageBreadcrumb
        items={[
          { title: "Home", to: "/admin" },
          { title: "CMS Pages" },
        ]}
      />

      <ComponentCard title="All CMS Pages">
        {/* Filters */}
        <div className="flex flex-wrap items-center justify-end gap-4 flex-grow">
          <SearchFilter
            value={searchTerm}
            onChange={(value) => {
              setSearchTerm(value);
              handlePageChange(1);
            }}
            placeholder="Search title, slug, description..."
          />

          <StatusFilter
            value={statusFilter}
            onChange={(value) => {
              setStatusFilter(value);
              handlePageChange(1);
            }}
            options={["All", "Active", "Inactive"]}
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
            <div className="">
                <Button onClick={() => navigate("/admin/cms/page/add")}>
                Add New Page
                </Button>
            </div>
        </div>

        {/* Results Info */}
        <p className="mb-5 text-sm text-gray-600 dark:text-gray-400">
          Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
          {Math.min(currentPage * ITEMS_PER_PAGE, pages?.length)} of {pages?.length} pages
        </p>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <div className="overflow-x-auto">
            <Table className="w-full">
              <TableHeader className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                <TableRow>
                  <TableCell isHeader className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Page Title
                  </TableCell>
                  <TableCell isHeader className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Slug
                  </TableCell>
                  <TableCell isHeader className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Menu
                  </TableCell>
                  <TableCell isHeader className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Status
                  </TableCell>
                  <TableCell isHeader className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Created
                  </TableCell>
                  <TableCell isHeader className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-gray-200 dark:divide-gray-700">
                {loading ? (
                  <TableRow>
                     <TableCell colSpan={6} className="px-6 py-12 text-center text-gray-500">Loading...</TableCell>
                  </TableRow>
                ) : pages.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                      No pages found matching your filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  pages.map((page) => (
                    <TableRow
                      key={page.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <TableCell className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {page.title}
                        </div>
                        {page.short_description && (
                          <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {page.short_description}
                          </div>
                        )}
                      </TableCell>

                      <TableCell className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                        /{page.slug}
                      </TableCell>

                      <TableCell className="px-6 py-4">
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                          {page.menu.charAt(0).toUpperCase() + page.menu.slice(1)}
                        </span>
                      </TableCell>

                      <TableCell className="px-6 py-4">
                        <button
                          onClick={() => handleStatusToggle(page._id, page.status, page.title)}
                          className="cursor-pointer transition-opacity hover:opacity-80"
                        >
                          <Badge
                            size="sm"
                            color={page.status === "active" ? "success" : "error"}
                          >
                            {page.status.charAt(0).toUpperCase() + page.status.slice(1)}
                          </Badge>
                        </button>
                      </TableCell>

                      <TableCell className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                        {page.createdAt}
                      </TableCell>

                      <TableCell className="px-6 py-4 text-sm">
                        <div className="flex items-center gap-4">
                          <Link
                            to={`/admin/cms/page/view/${page._id}`}
                            className="text-brand-600 hover:text-brand-700 font-medium"
                          >
                            View
                          </Link>
                          <Link
                            to={`/admin/cms/page/edit/${page._id}`}
                            className="text-blue-600 hover:text-blue-700 font-medium"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDelete(page._id, page.title)}
                            className="text-red-600 hover:text-red-700 font-medium"
                          >
                            Delete
                          </button>
                        </div>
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