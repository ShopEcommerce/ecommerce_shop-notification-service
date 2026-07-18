jest.mock("../../config/mailer", () => ({
  transporter: {
    sendMail: jest.fn().mockResolvedValue({ messageId: "mock-message-id" }),
  },
}));

import { transporter } from "../../config/mailer";
import { EmailService } from "../email.service";

describe("EmailService", () => {
  it("builds the verification email with the correct frontend link", async () => {
    await EmailService.sendVerificationEmail(
      "alice@example.com",
      "verify-token-123",
    );

    expect(transporter.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "alice@example.com",
        subject: "Teleshop - Verify Your Email Address",
        html: expect.stringContaining(
          "http://localhost:5173/verify-email?token=verify-token-123",
        ),
      }),
    );
  });

  it("builds the password reset email with the correct frontend link", async () => {
    await EmailService.sendPasswordResetEmail(
      "alice@example.com",
      "reset-token-456",
    );

    expect(transporter.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "alice@example.com",
        subject: "Teleshop - Password Reset Request",
        html: expect.stringContaining(
          "http://localhost:5173/reset-password?token=reset-token-456",
        ),
      }),
    );
  });
});
