import pino from "pino";

const logger = pino();

async function main() {
  logger.info(
    "Notification Service uses persistence only for inbox/idempotency. No seed data required.",
  );
}

main().catch((error) => {
  logger.error(error);
  throw error;
});
