import pino from "pino";
import { Subjects } from "@teleshop/common";
import { InboxRepository } from "../modules/inbox/inbox.repository";
import {
  EmailDeliveryRepository,
  EmailDeliveryTemplate,
} from "../modules/email-delivery/email-delivery.repository";
import { EmailService } from "./email.service";

const logger = pino({ name: "EmailDeliveryService" });

const MAX_DELIVERY_ATTEMPTS = 5;
const WORKER_BATCH_SIZE = 20;

type QueueDeliveryInput = {
  eventId: string;
  subject: Subjects;
  recipient: string;
  template: EmailDeliveryTemplate;
  payload: Record<string, string>;
};

export class EmailDeliveryService {
  static async queueDelivery(input: QueueDeliveryInput) {
    return EmailDeliveryRepository.createOrGetDelivery({
      eventId: input.eventId,
      subject: input.subject,
      recipient: input.recipient,
      template: input.template,
      payload: input.payload,
    });
  }

  static async processDelivery(deliveryId: string) {
    const delivery = await EmailDeliveryRepository.claimDelivery(deliveryId);

    if (!delivery) {
      return false;
    }

    try {
      await this.sendByTemplate(
        delivery.template as EmailDeliveryTemplate,
        delivery.recipient,
        delivery.payload as Record<string, string>,
      );

      await EmailDeliveryRepository.markAsSent(delivery.id);
      await InboxRepository.markAsProcessed(delivery.eventId, delivery.subject);

      logger.info(
        {
          deliveryId: delivery.id,
          eventId: delivery.eventId,
          recipient: delivery.recipient,
          attempts: delivery.attempts,
        },
        "Email delivery sent successfully",
      );

      return true;
    } catch (error: any) {
      await EmailDeliveryRepository.markAsFailed(
        delivery.id,
        error?.message || "Unknown email delivery error",
      );

      logger.warn(
        {
          deliveryId: delivery.id,
          eventId: delivery.eventId,
          recipient: delivery.recipient,
          attempts: delivery.attempts,
          error: error?.message,
        },
        "Email delivery failed and will be retried by worker",
      );

      return false;
    }
  }

  static async processPendingDeliveries() {
    const deliveries = await EmailDeliveryRepository.getRetryableDeliveries(
      WORKER_BATCH_SIZE,
      MAX_DELIVERY_ATTEMPTS,
    );

    for (const delivery of deliveries) {
      await this.processDelivery(delivery.id);
    }
  }

  private static async sendByTemplate(
    template: EmailDeliveryTemplate,
    recipient: string,
    payload: Record<string, string>,
  ) {
    switch (template) {
      case "verification":
        return EmailService.sendVerificationEmail(
          recipient,
          payload.verificationToken,
        );
      case "password-reset":
        return EmailService.sendPasswordResetEmail(
          recipient,
          payload.resetToken,
        );
      default:
        throw new Error(`Unsupported email template: ${template}`);
    }
  }
}
