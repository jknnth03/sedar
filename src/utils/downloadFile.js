// RTK Query responseHandler for file downloads: saves the blob under the
// filename from Content-Disposition (the backend adds _YYYYMMDD_HHMMSS).
// On an error response it returns the JSON body so the caller can show it.
export const makeDownloadHandler = (fallbackName) => async (response) => {
  if (!response.ok) {
    try {
      return await response.json();
    } catch (error) {
      return null;
    }
  }

  const blob = await response.blob();
  const disposition = response.headers.get("Content-Disposition") || "";
  const match = disposition.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
  const filename = match
    ? decodeURIComponent(match[1])
    : typeof fallbackName === "function"
      ? fallbackName()
      : fallbackName;

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);

  return { filename };
};

// _YYYYMMDD_HHMMSS for a fallback filename, in Manila time.
export const fileTimestamp = (date = new Date()) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );
  return `${parts.year}${parts.month}${parts.day}_${parts.hour}${parts.minute}${parts.second}`;
};
