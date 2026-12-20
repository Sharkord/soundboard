const getErrorMessage = (error: unknown): string =>
  error instanceof Error && error.message
    ? error.message
    : "Something went wrong.";

// admins type limits in, so a negative or empty one counts as 0. Shared so the
// server enforces exactly what the upload form allows.
const toLimit = (value: number) => Math.max(0, value || 0);

const toMaxBytes = (maxFileSizeKb: number) => toLimit(maxFileSizeKb) * 1024;

const toMaxDurationMs = (maxDurationSeconds: number) =>
  toLimit(maxDurationSeconds) * 1000;

export { getErrorMessage, toLimit, toMaxBytes, toMaxDurationMs };
