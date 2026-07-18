import pino from "pino";

const logger = pino();

async function main() {
  logger.info(
    "Notification Service has no persistent storage to seed. Nothing to do.",
  );
}

main().catch((error) => {
  logger.error(error);
  throw error;
});
