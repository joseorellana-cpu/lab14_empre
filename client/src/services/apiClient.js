// The ONLY Axios instance of the app. The API's base address is configured here, once (VITE_API_URL in .env).
// Components never import axios: they call the services. The token of the session travels in every request
// as "Authorization: Token <key>" (the session sets it with setAuthToken).
import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { Accept: "application/json" },
});

let authToken = null;
let onUnauthorized = null;

export function setAuthToken(token) {
  authToken = token;
}

/** Called when the API answers 401 to a request that carried a token (expired or deleted token). */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

apiClient.interceptors.request.use((config) => {
  if (authToken) config.headers.Authorization = `Token ${authToken}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config?.headers?.Authorization && onUnauthorized) onUnauthorized();
    return Promise.reject(error);
  }
);

export default apiClient;
