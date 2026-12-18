import axios from "axios";
import api from "./api";

// const baseURL = process.env.REACT_APP_API_URL;

export const getReports = async () => {
  const programs = await axios.get(
    `${process.env.REACT_APP_BASE_URL}api/reports`,
  );

  return programs.data.data;
};

export const getAllTestimonials = async () => {
  return api.get("/api/testimonials");
};

// courses
export const getUnauthenticatedPublishedCourses = async () => {
  return api.get("/api/courses/catalog", {
    skipAuth: true,
  });
};

export const getAllCourses = async () => {
  return api.get("/api/courses");
};

export const getACourse = async (slug) => {
  return api.get(`/api/courses/${slug}`);
};

//outreach
export const getOutreach = async () => {
  return api.get("/api/outreach");
};

// authentication

export const getMe = async () => {
  return api.get("/api/auth/me");
};

export const validateResetLink = async (token) => {
  return api.get("/api/auth/reset-password/validate", {
    params: { token },
  });
};

// consent

export const approveConsent = async (token) => {
  return api.get("/api/consent/approve", {
    params: { token },
    skipAuth: true,
  });
};

export const declineConsent = async (token) => {
  return api.get("/api/consent/decline", {
    params: { token },
    skipAuth: true,
  });
};

// learning
export const getMyCourse = async (slug) => {
  return api.get(`/api/learning/courses/${slug}`);
};

export const getMyLearning = async () => {
  return api.get("/api/learning/me");
};

export const getCertificates = async (certificateId) => {
  return api.get(`/api/learning/certificates/${certificateId}/download`, {
    responseType: "blob",
  });
};

export const getCourseRoadmap = async (slug) => {
  return await api.get(`/api/courses/${slug}/roadmap`);
};

export const getCourseLesson = async (slug, lessonId) => {
  return await api.get(`/api/courses/${slug}/lessons/${lessonId}`);
};
