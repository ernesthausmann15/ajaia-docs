import { z } from "zod";
import { MARK_TYPES, NODE_TYPES } from "@/lib/editor-schema";
import { AppError } from "@/lib/errors";

// All request schemas live here. See docs/vault/04 Engineering/Validation and Error Handling.md

/** Trim and lower-case first, then check the format (zod runs checks in order). */
const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

const title = z
  .string()
  .trim()
  .min(1, "Title must be 1–200 characters")
  .max(200, "Title must be 1–200 characters");

/** ~1 MB of serialized editor JSON. */
export const MAX_CONTENT_BYTES = 1_000_000;

const markSchema = z.object({
  type: z.enum(MARK_TYPES),
  attrs: z.record(z.string(), z.unknown()).optional(),
});

type TipTapNode = {
  type: (typeof NODE_TYPES)[number];
  attrs?: Record<string, unknown>;
  content?: TipTapNode[];
  marks?: z.infer<typeof markSchema>[];
  text?: string;
};

const nodeSchema: z.ZodType<TipTapNode> = z.lazy(() =>
  z.object({
    type: z.enum(NODE_TYPES, "Unsupported content type"),
    attrs: z.record(z.string(), z.unknown()).optional(),
    content: z.array(nodeSchema).optional(),
    marks: z.array(markSchema).optional(),
    text: z.string().optional(),
  }),
);

/** TipTap JSON: `{ type: "doc", content: [...] }` with only the nodes and marks the editor supports. */
export const tiptapDocSchema = z
  .object({
    type: z.literal("doc", "Content must be a TipTap document"),
    content: z.array(nodeSchema).optional(),
  })
  .refine((doc) => JSON.stringify(doc).length <= MAX_CONTENT_BYTES, "Document is too large (max 1 MB)");

export const createDocSchema = z.object({ title: title.optional() });

export const patchDocSchema = z
  .object({
    title: title.optional(),
    content: tiptapDocSchema.optional(),
    baseUpdatedAt: z.iso.datetime({ offset: true }).optional(),
  })
  .refine((v) => v.title !== undefined || v.content !== undefined, "Nothing to update");

export const shareSchema = z.object({ email });

/**
 * Route ids are UUIDs. Anything else cannot exist, so it is a 404 (not a 400):
 * the response must look the same as for a document the user can't see.
 */
export function parseId(value: string, what = "Document"): string {
  const r = z.uuid().safeParse(value);
  if (!r.success) throw new AppError(404, "NOT_FOUND", `${what} not found`);
  return r.data;
}

export const exportQuerySchema = z.object({
  format: z.enum(["md"], "Only format=md is supported").default("md"),
});
