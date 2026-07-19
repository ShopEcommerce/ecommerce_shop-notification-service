import pino from "pino";
import { EmailDeliveryService } from "../services/email-delivery.service";

const logger = pino({ name: "EmailDeliveryWorker" });

export const startEmailDeliveryWorker = () => {
  let isProcessing = false;

  logger.info("Email delivery worker started");

  setInterval(async () => {
    if (isProcessing) {
      return;
    }

    isProcessing = true;

    try {
      await EmailDeliveryService.processPendingDeliveries();
    } catch (error: any) {
      logger.error(
        { error: error?.message },
        "Email delivery worker failed while processing retry queue",
      );
    } finally {
      isProcessing = false;
    }
  }, 5000);
};
