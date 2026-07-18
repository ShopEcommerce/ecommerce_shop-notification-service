import { ConsumeMessage } from "amqplib";
import { BaseListener, Subjects, UserRegisteredEvent } from "@teleshop/common";
import { InboxRepository } from "../../modules/inbox/inbox.repository";
import { EmailService } from "../../services/email.service";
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

    await EmailService.sendVerificationEmail(
      data.email,
      data.verificationToken,
    );
    await InboxRepository.markAsProcessed(eventId, this.subject);
  }
}
