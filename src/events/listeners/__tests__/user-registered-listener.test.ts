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

import { UserRegisteredListener } from "../user-registered-listener";
import { InboxRepository } from "../../../modules/inbox/inbox.repository";
import { EmailDeliveryService } from "../../../services/email-delivery.service";

describe("UserRegisteredListener", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("queues and processes the verification email delivery", async () => {
    const listener = new UserRegisteredListener({} as any);
    jest.spyOn(InboxRepository, "isEventProcessed").mockResolvedValue(false);
    jest
      .spyOn(EmailDeliveryService, "queueDelivery")
      .mockResolvedValue({ id: "delivery-1" } as never);
    jest.spyOn(EmailDeliveryService, "processDelivery").mockResolvedValue(true);

    await listener.onMessage(
      {
        id: "evt-user-registered-1",
        type: "user.registered",
        occurredAt: new Date().toISOString(),
        version: 1,
        correlationId: "corr-1",
        userId: "user-1",
        email: "alice@example.com",
        role: "CUSTOMER",
        verificationToken: "verify-token-123",
      },
      {} as any,
    );

    expect(EmailDeliveryService.queueDelivery).toHaveBeenCalledWith(
      expect.objectContaining({
        eventId: "evt-user-registered-1",
        subject: "user.registered",
        recipient: "alice@example.com",
        template: "verification",
        payload: {
          verificationToken: "verify-token-123",
        },
      }),
    );
    expect(EmailDeliveryService.processDelivery).toHaveBeenCalledWith(
      "delivery-1",
    );
  });

  it("skips sending when the event was already processed", async () => {
    const listener = new UserRegisteredListener({} as any);
    jest.spyOn(InboxRepository, "isEventProcessed").mockResolvedValue(true);

    await listener.onMessage(
      {
        id: "evt-user-registered-2",
        type: "user.registered",
        occurredAt: new Date().toISOString(),
        version: 1,
        correlationId: "corr-1",
        userId: "user-1",
        email: "alice@example.com",
        role: "CUSTOMER",
        verificationToken: "verify-token-123",
      },
      {} as any,
    );

    expect(EmailDeliveryService.queueDelivery).not.toHaveBeenCalled();
  });

  it("keeps the delivery queued for worker retry when immediate send fails", async () => {
    const listener = new UserRegisteredListener({} as any);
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
          id: "evt-user-registered-3",
          type: "user.registered",
          occurredAt: new Date().toISOString(),
          version: 1,
          correlationId: "corr-3",
          userId: "user-3",
          email: "retry@example.com",
          role: "CUSTOMER",
          verificationToken: "verify-token-retry",
        },
        {} as any,
      ),
    ).resolves.toBeUndefined();
  });
});
