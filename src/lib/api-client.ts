import type { ApiErrorPayload } from "@/types/domain";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly action?: string;

  constructor(message: string, status: number, code = "UPSTREAM_FAILED", action?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.action = action;
  }
}

export function extractErrorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

/**
 * Typed fetch wrapper that normalizes JSON error payloads into ApiError
 * while preserving FormData and custom headers.
 */
export async function apiFetch<T = unknown>(
  url: string,
  init: RequestInit = {}
): Promise<T> {
  const headers = new Headers(init.headers);
  const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData;
  if (!isFormData && init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers,
      credentials: init.credentials ?? "same-origin",
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError("Connection error. Please check your network and try again.", 0, "NETWORK_ERROR");
  }

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  if (!res.ok) {
    let payload: Partial<ApiErrorPayload> = {};
    if (isJson) {
      try {
        payload = (await res.json()) as Partial<ApiErrorPayload>;
      } catch {
        payload = {};
      }
    }
    const message = payload.error?.message || `Request failed (${res.status}).`;
    const code = payload.error?.code || "UPSTREAM_FAILED";
    const action = payload.error?.action;
    throw new ApiError(message, res.status, code, action);
  }

  if (res.status === 204 || !isJson) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

export function apiJson<T = unknown>(
  url: string,
  method: "POST" | "PATCH" | "PUT" | "DELETE",
  body?: unknown,
  init: RequestInit = {}
): Promise<T> {
  return apiFetch<T>(url, {
    ...init,
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
