import jwt from "jsonwebtoken";
import { SessionPayload } from "@/types/auth";
import { cookies } from "next/headers";

const SECRET = process.env.SESSION_SECRET || "your-session-secret-change-this";
const TOKEN_EXPIRY = "24h";

export async function createSession(payload: Omit<SessionPayload, "iat" | "exp">): Promise<string> {
  const token = jwt.sign(payload, SECRET, { expiresIn: TOKEN_EXPIRY });

  const cookieStore = await cookies();
  cookieStore.set("auth_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 24 * 60 * 60, // 24 hours
  });

  return token;
}

export async function getSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return null;
    }

    const payload = jwt.verify(token, SECRET) as SessionPayload;
    return payload;
  } catch (error) {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("auth_token");
}

export function verifyToken(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, SECRET) as SessionPayload;
  } catch (error) {
    return null;
  }
}
