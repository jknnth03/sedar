// The backend returns the real status (404 / 409 / 422 ...) with the body
// { message, error } since B39. Show its message for any 4xx; keep the
// screen's own text for 5xx, network errors and non-API errors.
export const getApiErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again.",
) => {
  const status = Number(error?.status);
  if (status >= 400 && status < 500) {
    const data = error?.data;
    if (typeof data?.message === "string" && data.message.trim()) {
      return data.message;
    }
    const fieldError = Object.values(data?.errors ?? {}).flat()[0];
    if (typeof fieldError === "string" && fieldError.trim()) return fieldError;
  }
  return fallback;
};
