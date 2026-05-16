import { ConsumeMessage } from 'amqplib';
import { BaseListener, Subjects, UserRegisteredEvent } from '@teleshop/common';
import { EmailService } from '../../services/email.service';

export class UserRegisteredListener extends BaseListener<UserRegisteredEvent> {
  readonly subject = Subjects.UserRegistered;
  queueGroupName = 'notification-service-user-registered-queue';

  async onMessage(data: UserRegisteredEvent['data'], msg: ConsumeMessage): Promise<void> {
    await EmailService.sendVerificationEmail(data.email, data.verificationToken);
  }
}
