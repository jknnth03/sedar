export const getResult = (response) => response?.result ?? response ?? null;

export const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again.",
) => {
  const data = error?.data;
  if (typeof data?.message === "string" && data.message) return data.message;
  const first = Array.isArray(data?.errors) ? data.errors[0] : null;
  if (first?.detail) return first.detail;
  if (typeof error?.error === "string") return error.error;
  return fallback;
};

export const getRowErrors = (error) => {
  const data = error?.data;
  if (Array.isArray(data?.row_errors)) return data.row_errors;
  if (Array.isArray(data?.errors?.row_errors)) return data.errors.row_errors;
  if (Array.isArray(data?.result?.row_errors)) return data.result.row_errors;
  return [];
};

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const toDate = (value) => {
  if (!value) return null;
  if (typeof value === "string" && DATE_ONLY.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatDate = (value) => {
  const date = toDate(value);
  return date
    ? date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;
};

export const formatDateTime = (value) => {
  const date = toDate(value);
  return date
    ? date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : null;
};

export const getPersonName = (person) => {
  if (!person) return null;
  if (typeof person === "string") return person;
  const fullName = [person.first_name, person.last_name]
    .filter(Boolean)
    .join(" ");
  return person.full_name || person.name || fullName || person.username || null;
};

export const getApplyReminderText = (reminder) => {
  if (!reminder) return null;
  if (typeof reminder === "string") return reminder;
  if (typeof reminder === "object") {
    if (reminder.message) return reminder.message;
    if (reminder.year)
      return `The ${reminder.year} setup is final but not applied yet.`;
  }
  return "A final setup is not applied yet.";
};

export const SETUP_STATUS_CHIP = {
  DRAFT: {
    backgroundColor: "#fdf3d8",
    color: "#8a6100",
    border: "1px solid #e6c870",
  },
  FINAL: {
    backgroundColor: "var(--bg-subtle)",
    color: "var(--accent-on-bg)",
    border: "1px solid var(--accent-on-bg)",
  },
};
