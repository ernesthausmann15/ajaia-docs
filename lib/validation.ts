import { z } from "zod";

// All request schemas live here. See docs/vault/04 Engineering/Validation and Error Handling.md

export const loginSchema = z.object({
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  password: z.string().min(1, "Enter your password"),
});
