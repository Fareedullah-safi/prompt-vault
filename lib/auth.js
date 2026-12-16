import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import connectMongo from "@/lib/mongodb";
import User from "@/models/User";

const COOKIE_NAME = "prompt_vault_session";
const secret = () => {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) throw new Error("Set JWT_SECRET to a random secret with at least 32 characters.");
  return new TextEncoder().encode(value);
};

export async function createSession(user) {
  const token = await new SignJWT({ sub: user.id, browserWrap: randomBytes(32).toString("hex") })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function getCurrentUser(includeWrap = false) {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (typeof payload.sub !== "string") return null;
    await connectMongo();
    const user = await User.findById(payload.sub).select("name email createdAt").lean();
    if (!user) return null;
    return { ...(includeWrap === true ? {browserWrap: payload.browserWrap} : {}), id: user._id.toString(), name: user.name, email: user.email, createdAt: user.createdAt };
  } catch {
    return null;
  }
}
