import cors from "cors";
import express from "express";
import { createAuthHandlers } from "./auth.js";

/**
 * @param {{ pool: import("./auth.js").AuthPool, jwtSecret?: string }} options
 * @returns {import('express').Express}
 */
export function createApp({ pool, jwtSecret }) {
  const app = express();
  const auth = createAuthHandlers(pool, jwtSecret);

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "16kb" }));
  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });
  app.post("/api/auth/signup", auth.signup);
  app.post("/api/auth/login", auth.login);
  app.get("/api/auth/me", auth.currentUser);
  app.post("/api/auth/logout", auth.logout);

  app.use((
    /** @type {Error} */ error,
    /** @type {import("express").Request} */ _request,
    /** @type {import("express").Response} */ response,
    /** @type {import("express").NextFunction} */ _next,
  ) => {
    console.error("API request failed:", error);
    void _request;
    void _next;
    response.status(500).json({ error: "Something went wrong. Please try again." });
  });

  return app;
}
