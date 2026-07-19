import { ConsumeMessage } from "amqplib";
import {
  BaseListener,
  Subjects,
  UserPasswordResetRequestedEvent,
} from "@teleshop/common";
import { InboxRepository } from "../../modules/inbox/inbox.repository";
import { EmailDeliveryService } from "../../services/email-delivery.service";
import pino from "pino";

const logger = pino({ name: "PasswordResetListener" });

export class PasswordResetListener extends BaseListener<UserPasswordResetRequestedEvent> {
  readonly subject = Subjects.UserPasswordResetRequested;
  queueGroupName = "notification-service-password-reset-queue";

  async onMessage(
    data: UserPasswordResetRequestedEvent["data"],
    _msg: ConsumeMessage,
  ): Promise<void> {
    const eventId =
      data.id ||
      (data as UserPasswordResetRequestedEvent["data"] & { eventId?: string })
        .eventId;
    const correlationId = data.correlationId || "N/A";

    if (!eventId) {
      throw new Error(
        "Invalid UserPasswordResetRequested payload: missing event identifier",
      );
    }

    logger.info(
      { correlationId, eventId, email: data.email, userId: data.userId },
      "Received UserPasswordResetRequested event",
    );

    if (await InboxRepository.isEventProcessed(eventId)) {
      logger.info(
        { correlationId, eventId },
        "UserPasswordResetRequested event already processed. Skipping email send.",
      );
      return;
    }

    const delivery = await EmailDeliveryService.queueDelivery({
      eventId,
      subject: this.subject,
      recipient: data.email,
      template: "password-reset",
      payload: {
        resetToken: data.resetToken,
      },
    });

    const delivered = await EmailDeliveryService.processDelivery(delivery.id);

    if (!delivered) {
      logger.warn(
        { correlationId, eventId, recipient: data.email },
        "Password reset email queued for retry after send failure",
      );
      return;
    }

    logger.info(
      { correlationId, eventId, recipient: data.email },
      "Password reset email delivered successfully",
    );
  }
}
