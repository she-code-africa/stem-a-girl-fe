// export const makeEnquiry = async (enquiryData) => {
//   const enquiryResponse = await axios.post(
//     `${baseURL}api/enquiry`,
//     enquiryData,
//   );
//   return enquiryResponse.data;
// };

import api from "./api";

export const makeEnquiry = async (enquiryData) => {
  return api.post("/api/enquiry", enquiryData);
};

// AUTHENTICATION
export const registerAUser = async (payload) => {
  return api.post("/api/auth/register", payload);
};

export const loginUser = async (payload) => {
  return api.post("/api/auth/login", payload);
};

export const forgotPassword = async (payload) => {
  return api.post("/api/auth/forgot-password", payload);
};

export const resetPassword = async (payload) => {
  return api.post("/api/auth/reset-password", payload);
};

export const logoutUser = async () => {
  return api.post("/api/auth/logout");
};

export const changePassword = async (payload, id) => {
  return api.patch(`/api/users/${id}/pwd`, payload);
};

export const changeAvatar = async (payload, id) => {
  return api.patch(`/api/users/${id}/avat`, payload);
};
