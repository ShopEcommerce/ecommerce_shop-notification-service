jest.mock("../../../modules/inbox/inbox.repository", () => ({
  InboxRepository: {
    isEventProcessed: jest.fn(),
    markAsProcessed: jest.fn(),
  },
}));

import { UserRegisteredListener } from "../user-registered-listener";
import { InboxRepository } from "../../../modules/inbox/inbox.repository";
import { EmailService } from "../../../services/email.service";

jest.mock("../../../services/email.service");

describe("UserRegisteredListener", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("forwards the verification token to EmailService", async () => {
    const listener = new UserRegisteredListener({} as any);
    jest.spyOn(InboxRepository, "isEventProcessed").mockResolvedValue(false);
    jest
      .spyOn(InboxRepository, "markAsProcessed")
      .mockResolvedValue({} as never);
    jest
      .spyOn(EmailService, "sendVerificationEmail")
      .mockResolvedValue(undefined);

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

    expect(EmailService.sendVerificationEmail).toHaveBeenCalledWith(
      "alice@example.com",
      "verify-token-123",
    );
    expect(InboxRepository.markAsProcessed).toHaveBeenCalledWith(
      "evt-user-registered-1",
      "user.registered",
    );
  });

  it("skips sending when the event was already processed", async () => {
    const listener = new UserRegisteredListener({} as any);
    jest.spyOn(InboxRepository, "isEventProcessed").mockResolvedValue(true);
    jest
      .spyOn(EmailService, "sendVerificationEmail")
      .mockResolvedValue(undefined);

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

    expect(EmailService.sendVerificationEmail).not.toHaveBeenCalled();
  });
});
