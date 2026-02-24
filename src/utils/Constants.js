import Swal from "sweetalert2";

export const SWAL_SETTINGS = {
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.addEventListener("mouseenter", Swal.stopTimer);
    toast.addEventListener("mouseleave", Swal.resumeTimer);
  },
  customClass: {
    popup: "mt-16" // moves toast down by 4rem from the top
  }
};

export const ROLE = {
  ADMIN: "admin",
  RESTAURANT: "restaurant",
  CUSTOMER: "customer",
  STAFF: "staff"
};

export const IMAGE_SIZE_LIMIT = 1 * 1024 * 1024; // 5MB
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/jpg", "image/webp", "image/gif", "image/svg+xml", "image/avif", "image/tiff", "image/bmp", "image/x-icon"];

export const STATUS = {
  ACTIVE: 1,
  INACTIVE: 0,
};

export const ACTIVE = 1;
export const INACTIVE = 0;
