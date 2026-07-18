jest.mock("../../../modules/inbox/inbox.repository", () => ({
  InboxRepository: {
    isEventProcessed: jest.fn(),
    markAsProcessed: jest.fn(),
  },
}));

import { PasswordResetListener } from "../password-reset-listener";
import { InboxRepository } from "../../../modules/inbox/inbox.repository";
import { EmailService } from "../../../services/email.service";

jest.mock("../../../services/email.service");

describe("PasswordResetListener", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("forwards the reset token to EmailService", async () => {
    const listener = new PasswordResetListener({} as any);
    jest.spyOn(InboxRepository, "isEventProcessed").mockResolvedValue(false);
    jest
      .spyOn(InboxRepository, "markAsProcessed")
      .mockResolvedValue({} as never);
    jest
      .spyOn(EmailService, "sendPasswordResetEmail")
      .mockResolvedValue(undefined);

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

    expect(EmailService.sendPasswordResetEmail).toHaveBeenCalledWith(
      "bob@example.com",
      "reset-token-456",
    );
    expect(InboxRepository.markAsProcessed).toHaveBeenCalledWith(
      "evt-password-reset-1",
      "user.password_reset_requested",
    );
  });

  it("skips sending when the event was already processed", async () => {
    const listener = new PasswordResetListener({} as any);
    jest.spyOn(InboxRepository, "isEventProcessed").mockResolvedValue(true);
    jest
      .spyOn(EmailService, "sendPasswordResetEmail")
      .mockResolvedValue(undefined);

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

    expect(EmailService.sendPasswordResetEmail).not.toHaveBeenCalled();
  });
});
