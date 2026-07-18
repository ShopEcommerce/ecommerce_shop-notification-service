import { ConsumeMessage } from "amqplib";
import { BaseListener, Subjects, UserRegisteredEvent } from "@teleshop/common";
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
    logger.info(
      { email: data.email, userId: data.userId },
      "Received UserRegistered event",
    );
    await EmailService.sendVerificationEmail(
      data.email,
      data.verificationToken,
    );
  }
}
