import { apiRequest } from "./http";

export const getExpensesRequest = (token) =>
  apiRequest("/expenses", { token });

export const getSummaryRequest = (token) =>
  apiRequest("/expenses/summary", { token });

export const createExpenseRequest = (token, payload) =>
  apiRequest("/expenses", { method: "POST", token, body: payload });

export const updateExpenseRequest = (token, id, payload) =>
  apiRequest(`/expenses/${id}`, { method: "PUT", token, body: payload });

export const deleteExpenseRequest = (token, id) =>
  apiRequest(`/expenses/${id}`, { method: "DELETE", token });
