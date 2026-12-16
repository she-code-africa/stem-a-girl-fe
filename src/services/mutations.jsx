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

export const verifyOtp = async (payload) => {
  return await api.post("/api/auth/verify-email", payload);
};

export const resendVerificationOtp = async () => {
  return await api.post("/api/auth/verify-email/resend");
};

export const resendConsentMail = async () => {
  return await api.post("/api/consent/resend");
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

export const changePassword = async ({ userId, payload }) => {
  return await api.patch(`/api/users/${userId}/pwd`, payload);
};

export const changeAvatar = async (payload, id) => {
  return api.patch(`/api/users/${id}/avat`, payload);
};

// enroll in a course
export const enrollInCourse = async (slug, guestProgress) => {
  console.log(slug, guestProgress);
  return api.post(
    `/api/learning/courses/${slug}/enroll`,
    guestProgress ? { guestProgress } : {},
  );
};

// marks course as completed

export const updateLessonProgress = async (slug, lessonId, payload) => {
  return api.patch(
    `/api/learning/courses/${slug}/lessons/${lessonId}/progress`,
    payload,
  );
};
