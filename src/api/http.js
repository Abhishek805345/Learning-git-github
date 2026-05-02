import { API_URL } from "../utils/constants";

const buildHeaders = (token, hasBody = false) => {
  const headers = {};
  if (hasBody) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
};

export const apiRequest = async (path, { method = "GET", token, body } = {}) => {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: buildHeaders(token, Boolean(body)),
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (_error) {
    const error = new Error("Unable to reach the server. Check your connection and try again.");
    error.isNetworkError = true;
    throw error;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong");
    error.status = response.status;
    throw error;
  }

  return data;
};
