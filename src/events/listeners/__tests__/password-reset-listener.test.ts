import { PasswordResetListener } from "../password-reset-listener";
import { EmailService } from "../../../services/email.service";

jest.mock("../../../services/email.service");

describe("PasswordResetListener", () => {
  it("forwards the reset token to EmailService", async () => {
    const listener = new PasswordResetListener({} as any);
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
  });
});
