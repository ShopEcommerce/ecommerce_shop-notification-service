import { ConsumeMessage } from "amqplib";
import {
  BaseListener,
  Subjects,
  UserPasswordResetRequestedEvent,
} from "@teleshop/common";
import { EmailService } from "../../services/email.service";
import pino from "pino";

const logger = pino({ name: "PasswordResetListener" });

export class PasswordResetListener extends BaseListener<UserPasswordResetRequestedEvent> {
  readonly subject = Subjects.UserPasswordResetRequested;
  queueGroupName = "notification-service-password-reset-queue";

  async onMessage(
    data: UserPasswordResetRequestedEvent["data"],
    _msg: ConsumeMessage,
  ): Promise<void> {
    logger.info(
      { email: data.email, userId: data.userId },
      "Received UserPasswordResetRequested event",
    );
    await EmailService.sendPasswordResetEmail(data.email, data.resetToken);
  }
}
