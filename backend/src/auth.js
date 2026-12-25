import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

/**
 * @typedef {object} AuthPool
 * @property {(sql: string, values?: string[]) => Promise<{rows: Array<{id: string, email: string, password_hash: string}>}>} query
 */

const cookieName = "downshift_session";
const sessionDurationSeconds = 60 * 60 * 24 * 7;
const passwordMinLength = 12;
const passwordMaxBytes = 72;

/**
 * @param {AuthPool} pool
 * @param {string} [secret]
 */
export function createAuthHandlers(pool, secret = process.env.JWT_SECRET) {
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("JWT_SECRET must contain at least 32 bytes");
  }
  if (!pool) {
    throw new Error("A PostgreSQL pool is required for authentication");
  }
  const key = new TextEncoder().encode(secret);

  /** @param {string} id @param {string} email */
  async function createSession(id, email) {
    return new SignJWT({ email })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(id)
      .setIssuedAt()
      .setExpirationTime(`${sessionDurationSeconds}s`)
      .sign(key);
  }

  /** @param {string} token */
  function sessionCookie(token) {
    return `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${sessionDurationSeconds}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
  }

  function clearSessionCookie() {
    return `${cookieName}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
  }

  return {
    /** @param {import("express").Request} request @param {import("express").Response} response */
    async signup(request, response) {
      const email = typeof request.body?.email === "string"
        ? request.body.email.trim().toLowerCase()
        : "";
      const password = typeof request.body?.password === "string"
        ? request.body.password
        : "";

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
        return response.status(400).json({ error: "Enter a valid email address." });
      }
      if (password.length < passwordMinLength || Buffer.byteLength(password) > passwordMaxBytes) {
        return response.status(400).json({
          error: `Password must be at least ${passwordMinLength} characters and no more than ${passwordMaxBytes} bytes.`,
        });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      let result;
      try {
        result = await pool.query(
          "INSERT INTO downshift_users (email, password_hash) VALUES ($1, $2) RETURNING id, email",
          [email, passwordHash],
        );
      } catch (error) {
        if (error && typeof error === "object" && "code" in error && error.code === "23505") {
          return response.status(409).json({ error: "An account with this email already exists." });
        }
        throw error;
      }

      const user = result.rows[0];
      const token = await createSession(user.id, user.email);
      response.setHeader("Set-Cookie", sessionCookie(token));
      return response.status(201).json({ user: { id: user.id, email: user.email } });
    },

    /** @param {import("express").Request} request @param {import("express").Response} response */
    async login(request, response) {
      const email = typeof request.body?.email === "string"
        ? request.body.email.trim().toLowerCase()
        : "";
      const password = typeof request.body?.password === "string"
        ? request.body.password
        : "";
      const result = await pool.query(
        "SELECT id, email, password_hash FROM downshift_users WHERE email = $1",
        [email],
      );
      const user = result.rows[0];

      if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return response.status(401).json({ error: "Email or password is incorrect." });
      }

      const token = await createSession(user.id, user.email);
      response.setHeader("Set-Cookie", sessionCookie(token));
      return response.json({ user: { id: user.id, email: user.email } });
    },

    /** @param {import("express").Request} request @param {import("express").Response} response */
    async currentUser(request, response) {
      const cookies = request.headers.cookie ?? "";
      const token = cookies.split(";").map((part) => part.trim())
        .find((part) => part.startsWith(`${cookieName}=`))
        ?.slice(cookieName.length + 1);
      if (!token) {
        return response.status(401).json({ error: "Authentication required." });
      }

      try {
        const { payload } = await jwtVerify(token, key);
        if (typeof payload.sub !== "string" || typeof payload.email !== "string") {
          throw new Error("Invalid session claims");
        }
        return response.json({ user: { id: payload.sub, email: payload.email } });
      } catch {
        response.setHeader("Set-Cookie", clearSessionCookie());
        return response.status(401).json({ error: "Authentication required." });
      }
    },

    /**
     * @param {import("express").Request} _request
     * @param {import("express").Response} response
     */
    logout(_request, response) {
      void _request;
      response.setHeader("Set-Cookie", clearSessionCookie());
      return response.status(204).end();
    },
  };
}
