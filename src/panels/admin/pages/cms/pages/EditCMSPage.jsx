// src/panels/admin/pages/EditCMSPage.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PageMeta from "../../../../../components/common/PageMeta";
import PageBreadcrumb from "../../../../../components/common/PageBreadcrumb";
import ComponentCard from "../../../../../components/common/ComponentCard";
import Form from "../../../../../components/form/Form";
import Label from "../../../../../components/form/Label";
import Input from "../../../../../components/form/input/Input";
import TextArea from "../../../../../components/form/input/TextArea";
import Button from "../../../../../components/ui/button/Button";
import Badge from "../../../../../components/ui/badge/Badge";
import { useFormik } from "formik";
import * as Yup from "yup";
import api from "../../../../../utils/axios";
import Swal from "sweetalert2";
import { SWAL_SETTINGS } from "../../../../../utils/Constants";
import RichTextEditor from "../../../../../components/form/input/RichTextEditor";
import { getCmsPage, updateCmsPage } from "../../../services/cmsService";

const validationSchema = Yup.object({
  title: Yup.string().required("Page title is required").min(3),
  slug: Yup.string()
    .required("Slug is required")
    .matches(/^[a-z0-9-_]+$/, "Invalid slug format"),
  status: Yup.string().oneOf(["active", "inactive"]).required(),
  menu: Yup.string().oneOf(["header", "footer", "custom"]).required(),
  short_description: Yup.string().max(500),
  long_description: Yup.string().required("Long description required"),
});

export default function EditCMSPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const formik = useFormik({
    initialValues: {
      title: "",
      slug: "",
      status: "active",
      menu: "custom",
      short_description: "",
      long_description: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      setSaving(true);
      try {
        const response = await updateCmsPage(id, values);
        if (response.success) {
          Swal.fire({
            icon: "success",
            text: "Page updated successfully!",
            ...SWAL_SETTINGS,
          });
        }
      } catch (err) {
        Swal.fire({
          icon: "error",
          text: err.response?.data?.message || "Update failed",
          ...SWAL_SETTINGS,
        });
      } finally {
        setSaving(false);
      }
    },
  });

  // Fetch page data
  useEffect(() => {
    const fetchPage = async () => {
      try {
        const response = await getCmsPage(id);
        if (response.success && response.data) {
          formik.setValues({
            title: response.data.title || "",
            slug: response.data.slug || "",
            status: response.data.status || "active",
            menu: response.data.menu || "custom",
            short_description: response.data.short_description || "",
            long_description: response.data.long_description || "",
          });
        }
      } catch (err) {
        Swal.fire({
          icon: "error",
          text: "Failed to load page",
          ...SWAL_SETTINGS,
        });
        navigate("/admin/cms/page/list/1");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchPage();
  }, [id, navigate]);

  const handleTitleChange = (e) => {
    const title = e.target.value;
    formik.setFieldValue("title", title);
    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
    formik.setFieldValue("slug", slug);
  };

  if (loading) {
    return <div className="text-center py-10">Loading page...</div>;
  }

  return (
    <>
      <PageMeta title="Edit CMS Page | Admin" description="Edit existing CMS page" />
      <PageBreadcrumb
        items={[
          { title: "Dashboard", to: "/admin" },
          { title: "CMS Pages", to: "/admin/cms/page/list/1" },
          { title: "Edit Page" },
        ]}
      />

      <ComponentCard title="Edit CMS Page">
        <Form onSubmit={formik.handleSubmit} className="space-y-6">
          {/* Same fields as Add form */}
          <div>
            <Label htmlFor="title">Page Title (English) *</Label>
            <Input
              id="title"
              name="title"
              value={formik.values.title}
              onChange={handleTitleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.title && !!formik.errors.title}
              hint={formik.touched.title && formik.errors.title}
            />
          </div>

          <div>
            <Label htmlFor="slug">Slug Of The Page *</Label>
            <Input
              id="slug"
              name="slug"
              value={formik.values.slug}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.slug && !!formik.errors.slug}
              hint={formik.touched.slug && formik.errors.slug}
            />
          </div>

          <div>
            <Label>Status *</Label>
            <div className="flex gap-6 mt-2">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="status"
                  value="active"
                  checked={formik.values.status === "active"}
                  onChange={formik.handleChange}
                />
                <Badge color="success" variant="light">Active</Badge>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="status"
                  value="inactive"
                  checked={formik.values.status === "inactive"}
                  onChange={formik.handleChange}
                />
                <Badge color="error" variant="light">Inactive</Badge>
              </label>
            </div>
          </div>

          <div>
            <Label>Menu Of The Page *</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
              {["header", "footer", "custom"].map((opt) => (
                <label key={opt} className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="menu"
                    value={opt}
                    checked={formik.values.menu === opt}
                    onChange={formik.handleChange}
                  />
                  <span className="capitalize text-sm">{opt === "custom" ? "None" : opt}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <Label>Short Description</Label>
            <TextArea
              name="short_description"
              rows={3}
              value={formik.values.short_description}
              onChange={formik.handleChange}
            />
          </div>

          <div>
            <Label>Long Description *</Label>
            <RichTextEditor
              value={formik.values.long_description}
              onChange={(value) => formik.setFieldValue("long_description", value)}
              onBlur={() => formik.setFieldTouched("long_description", true)}
              error={formik.touched.long_description && !!formik.errors.long_description}
              hint={formik.touched.long_description && formik.errors.long_description}
            />
          </div>

          <div className="flex justify-end gap-3 pt-6">
            <Button variant="outline" type="button" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Update Page"}
            </Button>
          </div>
        </Form>
      </ComponentCard>
    </>
  );
}