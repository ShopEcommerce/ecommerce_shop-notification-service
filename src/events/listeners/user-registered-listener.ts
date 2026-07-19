import { ConsumeMessage } from "amqplib";
import { BaseListener, Subjects, UserRegisteredEvent } from "@teleshop/common";
import { InboxRepository } from "../../modules/inbox/inbox.repository";
import { EmailDeliveryService } from "../../services/email-delivery.service";
import pino from "pino";

const logger = pino({ name: "UserRegisteredListener" });

export class UserRegisteredListener extends BaseListener<UserRegisteredEvent> {
  readonly subject = Subjects.UserRegistered;
  queueGroupName = "notification-service-user-registered-queue";

  async onMessage(
    data: UserRegisteredEvent["data"],
    _msg: ConsumeMessage,
  ): Promise<void> {
    const eventId =
      data.id ||
      (data as UserRegisteredEvent["data"] & { eventId?: string }).eventId;
    const correlationId = data.correlationId || "N/A";

    if (!eventId) {
      throw new Error(
        "Invalid UserRegistered payload: missing event identifier",
      );
    }

    logger.info(
      { correlationId, eventId, email: data.email, userId: data.userId },
      "Received UserRegistered event",
    );

    if (await InboxRepository.isEventProcessed(eventId)) {
      logger.info(
        { correlationId, eventId },
        "UserRegistered event already processed. Skipping email send.",
      );
      return;
    }

    const delivery = await EmailDeliveryService.queueDelivery({
      eventId,
      subject: this.subject,
      recipient: data.email,
      template: "verification",
      payload: {
        verificationToken: data.verificationToken,
      },
    });

    const delivered = await EmailDeliveryService.processDelivery(delivery.id);

    if (!delivered) {
      logger.warn(
        { correlationId, eventId, recipient: data.email },
        "Verification email queued for retry after send failure",
      );
      return;
    }

    logger.info(
      { correlationId, eventId, recipient: data.email },
      "Verification email delivered successfully",
    );
  }
}
