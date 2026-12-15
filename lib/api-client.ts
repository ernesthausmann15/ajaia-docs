"use client";

/** Error thrown by api() with the server's error code and a message safe to show. */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Options = Omit<RequestInit, "body"> & { json?: unknown; body?: BodyInit; redirectOn401?: boolean };

/**
 * Small fetch wrapper for the browser. Turns the API's error shape
 * `{ error: { code, message } }` into an ApiError. A 401 sends the user to /login.
 */
export async function api<T = unknown>(path: string, opts: Options = {}): Promise<T> {
  const { json, redirectOn401 = true, headers, ...rest } = opts;
  let res: Response;
  try {
    res = await fetch(path, {
      ...rest,
      headers: json !== undefined ? { "Content-Type": "application/json", ...headers } : headers,
      body: json !== undefined ? JSON.stringify(json) : opts.body,
      credentials: "same-origin",
    });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "Can't reach the server. Check your connection.");
  }

  if (res.status === 401 && redirectOn401) {
    const next = window.location.pathname + window.location.search;
    const target = next && next !== "/" ? `/login?next=${encodeURIComponent(next)}` : "/login";
    // Full page load on purpose: drops any client state from the old session.
    window.location.assign(target);
    throw new ApiError(401, "UNAUTHENTICATED", "Please log in");
  }

  if (!res.ok) {
    let code = "INTERNAL";
    let message = "Something went wrong";
    try {
      const body = await res.json();
      code = body?.error?.code ?? code;
      message = body?.error?.message ?? message;
    } catch {
      // Not JSON (e.g. a proxy error page). Keep the generic message.
    }
    throw new ApiError(res.status, code, message);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
