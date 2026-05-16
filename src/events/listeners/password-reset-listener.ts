import { ConsumeMessage } from 'amqplib';
import { BaseListener, Subjects, UserPasswordResetRequestedEvent } from '@teleshop/common';
import { EmailService } from '../../services/email.service';

export class PasswordResetListener extends BaseListener<UserPasswordResetRequestedEvent> {
  readonly subject = Subjects.UserPasswordResetRequested;
  queueGroupName = 'notification-service-password-reset-queue';

  async onMessage(data: UserPasswordResetRequestedEvent['data'], msg: ConsumeMessage): Promise<void> {
    await EmailService.sendPasswordResetEmail(data.email, data.resetToken);
  }
}
