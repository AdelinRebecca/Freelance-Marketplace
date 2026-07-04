import axios from "axios";

// Set up Axios instance with standard headers
const api = axios.create({
  baseURL: "http://localhost:5000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor to attach simulated JWT token (User ID) from localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("workhub_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;

export const CATEGORIES = [
  "Web Development",
  "Mobile Apps",
  "UI/UX Design",
  "Graphic Design",
  "AI & Machine Learning",
  "Data Science",
  "Video Editing",
  "Animation",
  "Content Writing",
  "Digital Marketing",
  "SEO",
  "Cybersecurity",
  "Translation",
  "Virtual Assistance"
];

export const COUNTRIES = [
  "United States",
  "United Kingdom",
  "Canada",
  "Singapore",
  "Germany",
  "India",
  "Australia",
  "Japan",
  "France",
  "Brazil"
];
