import {
  createCommentMock,
  createHistoryMock,
  createRequestMock,
  deleteCommentMock,
  deleteRequestMock,
  getCommentsMock,
  getHistoryMock,
  getPrioritiesMock,
  getRequestMock,
  getRequestsMock,
  getStatusesMock,
  updateRequestMock,
  updateRequestStatusMock
} from "./mockData.js";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
export const USE_MOCKS = !["false", "0", "no"].includes(
  String(import.meta.env.VITE_USE_MOCKS ?? "true").toLowerCase()
);

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    },
    ...options
  });

  if (!response.ok) {
    const message = await readError(response);
    throw new Error(message || `Ошибка API: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

async function readError(response) {
  try {
    const data = await response.json();
    return data.message || data.error || "";
  } catch {
    return response.statusText;
  }
}

function jsonOptions(method, body) {
  return {
    method,
    body: JSON.stringify(body)
  };
}

export function getStatuses() {
  return USE_MOCKS ? getStatusesMock() : request("/api/statuses");
}

export function getPriorities() {
  return USE_MOCKS ? getPrioritiesMock() : request("/api/priorities");
}

export function getRequests() {
  return USE_MOCKS ? getRequestsMock() : request("/api/requests");
}

export function getRequest(id) {
  return USE_MOCKS ? getRequestMock(id) : request(`/api/requests/${id}`);
}

export function createRequest(payload) {
  return USE_MOCKS ? createRequestMock(payload) : request("/api/requests", jsonOptions("POST", payload));
}

export function updateRequest(id, payload) {
  return USE_MOCKS ? updateRequestMock(id, payload) : request(`/api/requests/${id}`, jsonOptions("PUT", payload));
}

export function updateRequestStatus(id, payload) {
  return USE_MOCKS
    ? updateRequestStatusMock(id, payload)
    : request(`/api/requests/${id}/status`, jsonOptions("PATCH", payload));
}

export function deleteRequest(id) {
  return USE_MOCKS ? deleteRequestMock(id) : request(`/api/requests/${id}`, { method: "DELETE" });
}

export function getComments(requestId) {
  return USE_MOCKS ? getCommentsMock(requestId) : request(`/api/requests/${requestId}/comments`);
}

export function createComment(requestId, payload) {
  return USE_MOCKS
    ? createCommentMock(requestId, payload)
    : request(`/api/requests/${requestId}/comments`, jsonOptions("POST", payload));
}

export function deleteComment(id) {
  return USE_MOCKS ? deleteCommentMock(id) : request(`/api/comments/${id}`, { method: "DELETE" });
}

export function getHistory(requestId) {
  return USE_MOCKS ? getHistoryMock(requestId) : request(`/api/requests/${requestId}/history`);
}

export function createHistory(requestId, payload) {
  return USE_MOCKS
    ? createHistoryMock(requestId, payload)
    : request(`/api/requests/${requestId}/history`, jsonOptions("POST", payload));
}
