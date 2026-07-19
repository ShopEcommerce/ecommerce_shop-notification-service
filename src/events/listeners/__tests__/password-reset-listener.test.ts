jest.mock("../../../modules/inbox/inbox.repository", () => ({
  InboxRepository: {
    isEventProcessed: jest.fn(),
  },
}));

jest.mock("../../../services/email-delivery.service", () => ({
  EmailDeliveryService: {
    queueDelivery: jest.fn(),
    processDelivery: jest.fn(),
  },
}));

import { PasswordResetListener } from "../password-reset-listener";
import { InboxRepository } from "../../../modules/inbox/inbox.repository";
import { EmailDeliveryService } from "../../../services/email-delivery.service";

describe("PasswordResetListener", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("queues and processes the password reset email delivery", async () => {
    const listener = new PasswordResetListener({} as any);
    jest.spyOn(InboxRepository, "isEventProcessed").mockResolvedValue(false);
    jest
      .spyOn(EmailDeliveryService, "queueDelivery")
      .mockResolvedValue({ id: "delivery-1" } as never);
    jest.spyOn(EmailDeliveryService, "processDelivery").mockResolvedValue(true);

    await listener.onMessage(
      {
        id: "evt-password-reset-1",
        type: "user.password_reset_requested",
        occurredAt: new Date().toISOString(),
        version: 1,
        correlationId: "corr-2",
        userId: "user-2",
        email: "bob@example.com",
        resetToken: "reset-token-456",
      },
      {} as any,
    );

    expect(EmailDeliveryService.queueDelivery).toHaveBeenCalledWith(
      expect.objectContaining({
        eventId: "evt-password-reset-1",
        subject: "user.password_reset_requested",
        recipient: "bob@example.com",
        template: "password-reset",
        payload: {
          resetToken: "reset-token-456",
        },
      }),
    );
    expect(EmailDeliveryService.processDelivery).toHaveBeenCalledWith(
      "delivery-1",
    );
  });

  it("skips sending when the event was already processed", async () => {
    const listener = new PasswordResetListener({} as any);
    jest.spyOn(InboxRepository, "isEventProcessed").mockResolvedValue(true);

    await listener.onMessage(
      {
        id: "evt-password-reset-2",
        type: "user.password_reset_requested",
        occurredAt: new Date().toISOString(),
        version: 1,
        correlationId: "corr-2",
        userId: "user-2",
        email: "bob@example.com",
        resetToken: "reset-token-456",
      },
      {} as any,
    );

    expect(EmailDeliveryService.queueDelivery).not.toHaveBeenCalled();
  });

  it("keeps the delivery queued for worker retry when immediate send fails", async () => {
    const listener = new PasswordResetListener({} as any);
    jest.spyOn(InboxRepository, "isEventProcessed").mockResolvedValue(false);
    jest
      .spyOn(EmailDeliveryService, "queueDelivery")
      .mockResolvedValue({ id: "delivery-2" } as never);
    jest
      .spyOn(EmailDeliveryService, "processDelivery")
      .mockResolvedValue(false);

    await expect(
      listener.onMessage(
        {
          id: "evt-password-reset-3",
          type: "user.password_reset_requested",
          occurredAt: new Date().toISOString(),
          version: 1,
          correlationId: "corr-3",
          userId: "user-3",
          email: "retry@example.com",
          resetToken: "reset-token-retry",
        },
        {} as any,
      ),
    ).resolves.toBeUndefined();
  });
});
