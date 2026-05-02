import { apiRequest } from "./http";

export const loginRequest = (payload) =>
  apiRequest("/auth/login", { method: "POST", body: payload });

export const registerRequest = (payload) =>
  apiRequest("/auth/register", { method: "POST", body: payload });

export const getProfileRequest = (token) =>
  apiRequest("/auth/me", { token });
