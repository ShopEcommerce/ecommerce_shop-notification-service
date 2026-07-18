import "dotenv/config";
import { app } from "./app";
import { rabbitmqWrapper } from "@teleshop/common";
import pino from "pino";
import { UserRegisteredListener } from "./events/listeners/user-registered-listener";
import { PasswordResetListener } from "./events/listeners/password-reset-listener";

const logger = pino();

const start = async () => {
  if (!process.env.RABBITMQ_URL) {
    throw new Error("RABBITMQ_URL must be defined");
  }

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL must be defined");
  }

  try {
    await rabbitmqWrapper.connect(process.env.RABBITMQ_URL);

    // Graceful Shutdown
    process.on("SIGINT", () => rabbitmqWrapper.close());
    process.on("SIGTERM", () => rabbitmqWrapper.close());

    await Promise.all([
      new UserRegisteredListener(rabbitmqWrapper.channel).listen(),
      new PasswordResetListener(rabbitmqWrapper.channel).listen(),
    ]);

    const port = process.env.PORT;

    app.listen(port, () => {
      logger.info(`[Notification Service] is running on port ${port}`);
    });
  } catch (err) {
    logger.error({ msg: "Failed to start Notification Service", error: err });
  }
};

start();
