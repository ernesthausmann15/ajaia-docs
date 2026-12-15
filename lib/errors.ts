import { NextResponse, type NextRequest } from "next/server";
import { ZodError, z } from "zod";

/**
 * An expected error with an HTTP status and a stable, machine-readable code.
 * Every API error leaves the server in one shape:
 *   { error: { code, message, details? } }
 * See docs/vault/04 Engineering/Validation and Error Handling.md
 */
export class AppError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function errorResponse(status: number, code: string, message: string, details?: unknown) {
  return NextResponse.json(
    { error: { code, message, ...(details === undefined ? {} : { details }) } },
    { status },
  );
}

/** Pick the first readable zod issue message so the client can show it as-is. */
function firstIssueMessage(e: ZodError): string {
  const issue = e.issues[0];
  return issue?.message && issue.message !== "Required" ? issue.message : "Invalid input";
}

type RouteContext<P> = { params: Promise<P> };
type Handler<P> = (req: NextRequest, ctx: RouteContext<P>) => Promise<Response>;

/**
 * Wraps a route handler so that every thrown error becomes the standard error
 * shape. Unknown errors are logged on the server and never leak a stack trace.
 */
export function withErrors<P = Record<string, never>>(handler: Handler<P>): Handler<P> {
  return async (req, ctx) => {
    try {
      return await handler(req, ctx);
    } catch (e) {
      if (e instanceof AppError) return errorResponse(e.status, e.code, e.message, e.details);
      if (e instanceof ZodError) {
        return errorResponse(400, "VALIDATION_ERROR", firstIssueMessage(e), z.flattenError(e));
      }
      console.error(e);
      return errorResponse(500, "INTERNAL", "Something went wrong");
    }
  };
}

/** Largest JSON body we accept (the editor content limit is ~1 MB, plus room for the envelope). */
const MAX_JSON_BYTES = 1_100_000;

/**
 * Parse a JSON body. A broken body is a validation error, not a 500.
 * With `optional`, an empty body counts as `{}`.
 */
export async function readJson(req: NextRequest, { optional = false } = {}): Promise<unknown> {
  const text = await req.text();
  if (text.length > MAX_JSON_BYTES) {
    throw new AppError(413, "PAYLOAD_TOO_LARGE", "Request is too large");
  }
  if (optional && text.trim() === "") return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new AppError(400, "VALIDATION_ERROR", "Request body must be valid JSON");
  }
}
