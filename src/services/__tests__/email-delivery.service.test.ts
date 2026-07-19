jest.mock("../../modules/email-delivery/email-delivery.repository", () => ({
  EmailDeliveryRepository: {
    createOrGetDelivery: jest.fn(),
    claimDelivery: jest.fn(),
    getRetryableDeliveries: jest.fn(),
    markAsSent: jest.fn(),
    markAsFailed: jest.fn(),
  },
}));

jest.mock("../../modules/inbox/inbox.repository", () => ({
  InboxRepository: {
    markAsProcessed: jest.fn(),
  },
}));

jest.mock("../email.service", () => ({
  EmailService: {
    sendVerificationEmail: jest.fn(),
    sendPasswordResetEmail: jest.fn(),
  },
}));

import { Subjects } from "@teleshop/common";
import { EmailDeliveryRepository } from "../../modules/email-delivery/email-delivery.repository";
import { InboxRepository } from "../../modules/inbox/inbox.repository";
import { EmailDeliveryService } from "../email-delivery.service";
import { EmailService } from "../email.service";

describe("EmailDeliveryService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("marks delivery as sent and inbox processed when email send succeeds", async () => {
    jest.spyOn(EmailDeliveryRepository, "claimDelivery").mockResolvedValue({
      id: "delivery-1",
      eventId: "evt-1",
      subject: Subjects.UserRegistered,
      recipient: "alice@example.com",
      template: "verification",
      payload: { verificationToken: "verify-123" },
      attempts: 1,
    } as never);
    jest
      .spyOn(EmailService, "sendVerificationEmail")
      .mockResolvedValue(undefined);
    jest
      .spyOn(EmailDeliveryRepository, "markAsSent")
      .mockResolvedValue({} as never);
    jest
      .spyOn(InboxRepository, "markAsProcessed")
      .mockResolvedValue({} as never);

    const result = await EmailDeliveryService.processDelivery("delivery-1");

    expect(result).toBe(true);
    expect(EmailService.sendVerificationEmail).toHaveBeenCalledWith(
      "alice@example.com",
      "verify-123",
    );
    expect(EmailDeliveryRepository.markAsSent).toHaveBeenCalledWith(
      "delivery-1",
    );
    expect(InboxRepository.markAsProcessed).toHaveBeenCalledWith(
      "evt-1",
      Subjects.UserRegistered,
    );
  });

  it("marks delivery as failed and keeps it retryable when email send fails", async () => {
    jest.spyOn(EmailDeliveryRepository, "claimDelivery").mockResolvedValue({
      id: "delivery-2",
      eventId: "evt-2",
      subject: Subjects.UserPasswordResetRequested,
      recipient: "bob@example.com",
      template: "password-reset",
      payload: { resetToken: "reset-456" },
      attempts: 2,
    } as never);
    jest
      .spyOn(EmailService, "sendPasswordResetEmail")
      .mockRejectedValue(new Error("SMTP unavailable"));
    jest
      .spyOn(EmailDeliveryRepository, "markAsFailed")
      .mockResolvedValue({} as never);

    const result = await EmailDeliveryService.processDelivery("delivery-2");

    expect(result).toBe(false);
    expect(EmailDeliveryRepository.markAsFailed).toHaveBeenCalledWith(
      "delivery-2",
      "SMTP unavailable",
    );
  });
});
