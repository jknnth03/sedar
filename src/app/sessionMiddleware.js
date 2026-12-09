import { isRejectedWithValue } from "@reduxjs/toolkit";

// Name of the browser event SessionExpiredHandler (Providers.jsx) listens for.
export const SESSION_EXPIRED_EVENT = "sedar:session-expired";

// Requests where a 401 means "wrong username or password", not "expired".
const AUTH_ENDPOINTS = ["login", "logout"];

let expiring = false;
export const resetSessionExpiring = () => {
  expiring = false;
};

// When the server rejects the saved login (401), ask the app to log out.
export const sessionMiddleware = (api) => (next) => (action) => {
  if (
    isRejectedWithValue(action) &&
    action.payload?.status === 401 &&
    !AUTH_ENDPOINTS.includes(action.meta?.arg?.endpointName) &&
    api.getState().auth?.token &&
    !expiring
  ) {
    // Many requests can fail at once; only log out the first time.
    expiring = true;
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }
  return next(action);
};
