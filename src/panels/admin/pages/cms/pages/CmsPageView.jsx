// src/panels/admin/pages/CmsPageView.jsx
import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import PageMeta from "../../../../../components/common/PageMeta";
import PageBreadcrumb from "../../../../../components/common/PageBreadcrumb";
import ComponentCard from "../../../../../components/common/ComponentCard";
import Badge from "../../../../../components/ui/badge/Badge";
import Button from "../../../../../components/ui/button/Button";
import api from "../../../../../utils/axios";
import Swal from "sweetalert2";
import { SWAL_SETTINGS } from "../../../../../utils/Constants";
import { getCmsPage } from "../../../services/cmsService";

// Dummy data removed

export default function CmsPageView() {
  const { id } = useParams();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const response = await getCmsPage(id);
        if (response.success && response.data) {
          setPage(response.data);
        } else {
          Swal.fire({ icon: "error", text: "Page not found", ...SWAL_SETTINGS });
        }
      } catch (err) {
        Swal.fire({
          icon: "error",
          text: err.response?.data?.message || "Failed to load page",
          ...SWAL_SETTINGS,
        });
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchPage();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-lg text-gray-600 dark:text-gray-400">Loading page details...</p>
      </div>
    );
  }

  if (!page) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-lg text-gray-600 dark:text-gray-400">Page not found.</p>
      </div>
    );
  }

  return (
    <>
      <PageMeta title={`${page.title} | CMS Page`} description={page.short_description || "CMS Page Details"} />

      <PageBreadcrumb
        items={[
          { title: "Dashboard", to: "/admin" },
          { title: "CMS Pages", to: "/admin/cms/page/list/1" },
          { title: page.title },
        ]}
      />

      <ComponentCard
        title={page.title}
        extra={
          <div className="flex gap-3">
            <Button as={Link} to={`/admin/cms/edit/${page.id}`}>
              Edit Page
            </Button>
            <Button variant="outline" as={Link} to="/admin/cms/pages/1">
              Back to List
            </Button>
          </div>
        }
      >
        {/* Page Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Slug</p>
            <p className="text-base text-gray-900 dark:text-white font-medium">/{page.slug}</p>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Status</p>
            <Badge size="md" color={page.status === "active" ? "success" : "error"}>
              {page.status.charAt(0).toUpperCase() + page.status.slice(1)}
            </Badge>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Menu Placement</p>
            <span className="inline-block rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300">
              {page.menu.charAt(0).toUpperCase() + page.menu.slice(1)}
            </span>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Created Date</p>
            <p className="text-base text-gray-900 dark:text-white font-medium">
              {new Date(page.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>

          {page.updatedAt && (
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Last Updated</p>
              <p className="text-base text-gray-900 dark:text-white font-medium">
                {new Date(page.updatedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          )}
        </div>

        {/* Short Description */}
        {page.short_description && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">
              Short Description
            </h3>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {page.short_description}
            </p>
          </div>
        )}

        {/* Long Description / Full Content */}
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
            Page Content
          </h3>
          <div className="prose prose-sm max-w-none dark:prose-invert lg:prose-base">
            {/* If long_description is HTML, use dangerouslySetInnerHTML */}
            {page.long_description ? (
              <div dangerouslySetInnerHTML={{ __html: page.long_description }} />
            ) : (
              <p className="text-gray-500 dark:text-gray-400 italic">No content added yet.</p>
            )}
          </div>
        </div>

        {/* Public Preview Button */}
        <div className="mt-10 pt-6 border-t border-gray-200 dark:border-gray-700">
          <a
            href={`/${page.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-brand-600 hover:text-brand-700 font-medium"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Preview Public Page
          </a>
        </div>
      </ComponentCard>
    </>
  );
}