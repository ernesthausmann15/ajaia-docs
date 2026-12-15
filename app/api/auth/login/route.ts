import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { AppError, readJson, withErrors } from "@/lib/errors";
import { loginSchema } from "@/lib/validation";
import { setSessionCookie } from "@/lib/session";

// Compared against when the email is unknown, so both failure paths take the same time.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

export const POST = withErrors(async (req) => {
  const { email, password } = loginSchema.parse(await readJson(req));

  const user = await prisma.user.findUnique({ where: { email } });
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) {
    // Same message for an unknown email and a wrong password.
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  const res = NextResponse.json({ user: { id: user.id, email: user.email, name: user.name } });
  setSessionCookie(req, res, user.id);
  return res;
});
