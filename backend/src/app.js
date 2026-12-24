import cors from "cors";
import express from "express";

/** @returns {import('express').Express} */
export function createApp() {
  const app = express();

  app.use(
    cors({ origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173" }),
  );
  app.use(express.json({ limit: "16kb" }));
  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  return app;
}
