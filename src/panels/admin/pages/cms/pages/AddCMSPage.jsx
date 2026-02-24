// src/panels/admin/pages/AddCMSPage.jsx
import { useState } from "react";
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
import { createCmsPage } from "../../../services/cmsService";
import Swal from "sweetalert2";
import { SWAL_SETTINGS } from "../../../../../utils/Constants";
import RichTextEditor from "../../../../../components/form/input/RichTextEditor";
import Radio from "../../../../../components/form/input/Radio";
import { useNavigate } from "react-router-dom";

const validationSchema = Yup.object({
  title: Yup.string().required("Page title is required").min(3, "Title too short"),
  slug: Yup.string()
    .required("Slug is required")
    .matches(/^[a-z0-9-_]+$/, "Slug must be lowercase letters, numbers, and hyphens only"),
  status: Yup.string().oneOf(["active", "inactive"]).required("Status is required"),
  menu: Yup.string().oneOf(["header", "footer", "custom"]).required("Menu placement is required"),
  short_description: Yup.string().max(500, "Max 500 characters"),
  long_description: Yup.string().required("Long description is required"),
});

export default function AddCMSPage() {
  const navigate = useNavigate();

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
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      setSubmitting(true);
      try {
        const response = await createCmsPage(values);
        console.log("response====>", response);
        if (response.success) {
          console.log("response inside sucess ====>", response);
          Swal.fire({
            icon: "success",
            title: "Success",
            text: response.message || "Page created successfully!",
            ...SWAL_SETTINGS,
          });
          resetForm();
          navigate("/admin/cms/page/list/1");
        }
      } catch (error) {
        console.error("Full error object:", error);
        console.error("Error message:", error.message);
        console.error("Error response:", error.response);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: error.response?.data?.message || error.message || "Failed to create page",
          ...SWAL_SETTINGS,
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Auto-generate slug from title
  const handleTitleChange = (e) => {
    const title = e.target.value;
    formik.setFieldValue("title", title);
    const generatedSlug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
    formik.setFieldValue("slug", generatedSlug);
  };

  console.log("formik.values", formik.values);

  return (
      <>
          <PageMeta title="Add CMS Page | Admin" description="Create a new CMS page" />
          <PageBreadcrumb items={[{ title: "Dashboard", to: "/admin" }, { title: "CMS Pages", to: "/admin/cms/page/list/1" }, { title: "Add New" }]} />

          <ComponentCard title="Add New CMS Page">
              <Form onSubmit={formik.handleSubmit} className="space-y-6">
                  {/* Title */}
                  <div>
                      <Label htmlFor="title">Page Title *</Label>
                      <Input
                          id="title"
                          name="title"
                          placeholder="Enter page title"
                          value={formik.values.title}
                          onChange={handleTitleChange}
                          onBlur={formik.handleBlur}
                          error={formik.touched.title && !!formik.errors.title}
                          hint={formik.touched.title && formik.errors.title}
                      />
                  </div>

                  {/* Slug */}
                  <div>
                      <Label htmlFor="slug">Slug Of The Page *</Label>
                      <Input
                          id="slug"
                          name="slug"
                          placeholder="auto-generated-slug"
                          value={formik.values.slug}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          error={formik.touched.slug && !!formik.errors.slug}
                          hint={formik.touched.slug && formik.errors.slug}
                      />
                  </div>

                  {/* Status */}
                  <div>
                      <Label>Status *</Label>
                      <div className="flex gap-8 mt-3">
                          <Radio
                              id="status-active"
                              name="status"
                              value="active"
                              checked={formik.values.status === "active"}
                              onChange={(val) => formik.setFieldValue("status", val)}
                              onBlur={formik.handleBlur}
                              label={
                                  <Badge color="success" variant="light">
                                      Active
                                  </Badge>
                              }
                              error={formik.touched.status && !!formik.errors.status}
                              hint={formik.touched.status && formik.errors.status}
                          />
                          <Radio
                              id="status-inactive"
                              name="status"
                              value="inactive"
                              checked={formik.values.status === "inactive"}
                              onChange={(val) => formik.setFieldValue("status", val)}
                              onBlur={formik.handleBlur}
                              label={
                                  <Badge color="error" variant="light">
                                      Inactive
                                  </Badge>
                              }
                              error={formik.touched.status && !!formik.errors.status}
                              hint={formik.touched.status && formik.errors.status}
                          />
                      </div>
                  </div>

                  {/* Menu Placement */}
                  {/* <div>
                      <Label>Menu Of The Page *</Label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
                          {["header", "footer", "custom"].map((option) => (
                              <label key={option} className="flex items-center gap-3 cursor-pointer">
                                  <input
                                      type="radio"
                                      name="menu"
                                      value={option}
                                      checked={formik.values.menu === option}
                                      onChange={formik.handleChange}
                                      className="text-brand-500 focus:ring-brand-500"
                                  />
                                  <span className="capitalize text-sm text-gray-700 dark:text-gray-300">{option === "custom" ? "None" : option}</span>
                              </label>
                          ))}
                      </div>
                      {formik.touched.menu && formik.errors.menu && <p className="mt-1 text-sm text-error-500">{formik.errors.menu}</p>}
                  </div> */}

                  <div>
                      <Label>Menu Of The Page *</Label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
                          {["header", "footer", "custom"].map((option) => (
                              <Radio
                                  key={option}
                                  id={`menu-${option}`}
                                  name="menu"
                                  value={option}
                                  checked={formik.values.menu === option}
                                  onChange={(val) => formik.setFieldValue("menu", val)}
                                  onBlur={formik.handleBlur}
                                  label={option.charAt(0).toUpperCase() + option.slice(1)}
                                  error={formik.touched.menu && !!formik.errors.menu}
                                  hint={formik.touched.menu && formik.errors.menu}
                              />
                          ))}
                      </div>
                      {formik.touched.menu && formik.errors.menu && <p className="mt-1 text-sm text-error-500">{formik.errors.menu}</p>}
                  </div>

                  {/* Short Description */}
                  <div>
                      <Label htmlFor="short_description">Short Description (optional)</Label>
                      <TextArea
                          id="short_description"
                          name="short_description"
                          placeholder="Brief summary of the page (optional)"
                          rows={3}
                          value={formik.values.short_description}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                      />
                  </div>

                  {/* Long Description */}
                  <div>
                      <Label htmlFor="long_description">Long Description *</Label>
                      <TextArea
                          id="long_description"
                          name="long_description"
                          placeholder="Full content of the page"
                          rows={8}
                          value={formik.values.long_description}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          error={formik.touched.long_description && !!formik.errors.long_description}
                          hint={formik.touched.long_description && formik.errors.long_description}
                      />
                  </div>
                  <div>
                      <Label htmlFor="long_description">Long Description *</Label>
                      <RichTextEditor
                          value={formik.values.long_description}
                          onChange={(value) => formik.setFieldValue("long_description", value)}
                          onBlur={() => formik.setFieldTouched("long_description", true)}
                          error={formik.touched.long_description && !!formik.errors.long_description}
                          hint={formik.touched.long_description && formik.errors.long_description}
                      />
                  </div>

                  {/* Submit Buttons */}
                  <div className="flex justify-end gap-3 pt-4">
                      <Button variant="outline" type="button" onClick={() => window.history.back()}>
                          Cancel
                      </Button>
                      <Button type="submit" disabled={formik.isSubmitting}>
                          {formik.isSubmitting ? "Creating..." : "Create Page"}
                      </Button>
                  </div>
              </Form>
          </ComponentCard>
      </>
  );
}