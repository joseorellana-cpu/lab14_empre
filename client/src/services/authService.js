// Login, identity and logout against /api/auth/.
import apiClient from "./apiClient";

const authService = {
  /** POST /auth/login/ {username, password} -> { token, user } */
  login: (username, password) => apiClient.post("/auth/login/", { username, password }).then((r) => r.data),
  /** GET /auth/me/ -> the user behind the current token */
  me: () => apiClient.get("/auth/me/").then((r) => r.data),
  /** POST /auth/logout/ -> the token stops working on the server */
  logout: () => apiClient.post("/auth/logout/").then(() => undefined),
};

export default authService;
