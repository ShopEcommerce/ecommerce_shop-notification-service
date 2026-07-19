import express, { ErrorRequestHandler } from "express";
import { errorHandler, NotFoundError } from "@teleshop/common";
import { getMailerStatus } from "./config/mailer";

const app = express();

app.set("trust proxy", true);

app.use(express.json());

app.get("/health", (_req, res) => {
  const mailer = getMailerStatus();

  res.status(200).send({
    status: mailer.ready ? "ok" : "degraded",
    service: "notification-service",
    mailer,
  });
});

app.get("/ready", (_req, res) => {
  const mailer = getMailerStatus();

  if (!mailer.ready) {
    return res.status(503).send({
      status: "not_ready",
      service: "notification-service",
      mailer,
    });
  }

  return res.status(200).send({
    status: "ready",
    service: "notification-service",
    mailer,
  });
});

app.all(/.*/, () => {
  throw new NotFoundError();
});

app.use(errorHandler as unknown as ErrorRequestHandler);

export { app };
