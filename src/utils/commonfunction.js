import { ROLE } from "./Constants";

const production = import.meta.env.PROD;

export const encodeValue = (value) => {
  return Buffer.from(value, 'utf-8').toString('base64');
};

export const decodeValue = (value) => {
  return Buffer.from(value, 'base64').toString('utf-8');
};

export const TrimText = (value, size = 40) => {
  return value !== undefined && typeof value === "string" && value?.length > size
    ? value.slice(0, size) + "..."
    : value;
};

export const getUser = function (role) {
  const keyData = getLocalKey(role);
  if (keyData) {
    try {
      const userData = JSON.parse(keyData);
      return userData;
    } catch (err) {
      console.log("Invalid user data", err);
      return {};
    }
  } else {
    return {};
  }
};

export const logOutUser = (role, navigate = null) => {
  if (!role) role = ROLE.RESTAURANT; // Default fallback to stop loop
  removeLocalKey(role);

  // If we are logging out a specific role, we might want to check if another role is still active?
  // But for now, let's just redirect to the relevant login page.

  let loginUrl = "/"; // Default home

  if (role === ROLE.USER) {
    loginUrl = "/user/login"
  } else if (role === ROLE.ADMIN) {
    loginUrl = "/admin/login";
  } else if (role === ROLE.DRIVER) {
    loginUrl = "/driver/login";
  } else if (role === ROLE.RESTAURANT) {
    loginUrl = "/restaurant/login";
  } else if (role === ROLE.STAFF) {
    loginUrl = "/staff-login";
  }

  if (window.navigate_) {
    window.navigate_(loginUrl);
  } else if (navigate) {
    navigate(loginUrl);
  } else {
    window.location.href = loginUrl;
  }
};
export const logOutWithSwal = (role, navigate = null) => {
  Swal.fire({
    customClass: "swal-wide",
    title: t("msg_are_you_sure"),
    text: t("text_you_want_to_logout"),
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#5A045A",
    cancelButtonColor: "#fbae50",
    confirmButtonText: t("btn_yes"),
    cancelButtonText: t("btn_cancel")
  }).then((result) => {
    if (result.isConfirmed) {
      logOutUser(role);
      Swal.fire({
        icon: "success",
        text: t("msg_logout_successfully"),
        ...SWAL_SETTINGS,
      });
    }
  });
};

export const setLocalKey = (key, value) => {
  if (production === "true") {
    localStorage.setItem(encodeValue(key), encodeValue(value));
  } else {
    localStorage.setItem(key, value);
  }
};

export const getLocalKey = (key) => {
  if (production === "true") {
    if (localStorage.getItem(encodeValue(key))) {
      return decodeValue(localStorage.getItem(encodeValue(key)));
    }
  } else {
    if (localStorage.getItem(key)) {
      return localStorage.getItem(key);
    }
  }
};

export const removeLocalKey = (key) => {
  if (production === "true") {
    localStorage.removeItem(encodeValue(key));
  } else {
    localStorage.removeItem(key);
  }
};

export const setSessionKey = (key, value) => {
  if (production === "true") {
    sessionStorage.setItem(encodeValue(key), encodeValue(value));
  } else {
    sessionStorage.setItem(key, value);
  }
};

export const getSessionKey = (key) => {
  if (production === "true") {
    if (sessionStorage.getItem(encodeValue(key))) {
      return decodeValue(sessionStorage.getItem(encodeValue(key)));
    }
  } else {
    if (sessionStorage.getItem(key)) {
      return sessionStorage.getItem(key);
    }
  }
};

export const setReturnURL = (role) => {
  const URL = window.location.href.replace(window.location.origin, '');
  if (URL) {
    setSessionKey('return_url', URL);
    setSessionKey('return_url_role', role);
  }
  return true;
};