import { UserRegisteredListener } from "../user-registered-listener";
import { EmailService } from "../../../services/email.service";

jest.mock("../../../services/email.service");

describe("UserRegisteredListener", () => {
  it("forwards the verification token to EmailService", async () => {
    const listener = new UserRegisteredListener({} as any);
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
  });
});
