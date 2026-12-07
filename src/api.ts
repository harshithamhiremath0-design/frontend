const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
const TOKEN_KEY = "appointment-booking-token";

export interface ApiErrorPayload {
  field: string;
  message: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status = 0,
    public readonly errors: ApiErrorPayload[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  token?: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { body, token: tokenOverride, headers: suppliedHeaders, ...requestInit } =
    options;
  const headers = new Headers(suppliedHeaders);
  const token =
    tokenOverride === null
      ? null
      : tokenOverride ?? localStorage.getItem(TOKEN_KEY);

  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...requestInit,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new ApiError("Could not reach the API. Check that the backend is running.");
  }

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.message === "string"
        ? payload.message
        : "The request could not be completed.";
    const errors =
      isRecord(payload) && Array.isArray(payload.errors)
        ? payload.errors.filter(
            (error): error is ApiErrorPayload =>
              isRecord(error) &&
              typeof error.field === "string" &&
              typeof error.message === "string",
          )
        : [];
    const details = errors
      .map((error) => `${error.field}: ${error.message}`)
      .join("; ");
    throw new ApiError(
      details ? `${message}: ${details}` : message,
      response.status,
      errors,
    );
  }

  return payload as T;
}

export { TOKEN_KEY };
