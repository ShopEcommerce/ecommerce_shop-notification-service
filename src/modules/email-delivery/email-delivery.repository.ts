import { EmailDeliveryStatus, Prisma } from "@prisma/client";
import { prisma } from "../../db/prisma";

export type EmailDeliveryTemplate = "verification" | "password-reset";

type CreateDeliveryInput = {
  eventId: string;
  subject: string;
  recipient: string;
  template: EmailDeliveryTemplate;
  payload: Prisma.InputJsonValue;
};

const RETRYABLE_STATUSES = [
  EmailDeliveryStatus.PENDING,
  EmailDeliveryStatus.FAILED,
];

export class EmailDeliveryRepository {
  static async createOrGetDelivery(data: CreateDeliveryInput) {
    return prisma.emailDelivery.upsert({
      where: { eventId: data.eventId },
      update: {},
      create: {
        eventId: data.eventId,
        subject: data.subject,
        recipient: data.recipient,
        template: data.template,
        payload: data.payload,
      },
    });
  }

  static async claimDelivery(id: string) {
    const result = await prisma.emailDelivery.updateMany({
      where: {
        id,
        status: { in: RETRYABLE_STATUSES },
      },
      data: {
        status: EmailDeliveryStatus.PROCESSING,
        attempts: { increment: 1 },
        lastError: null,
      },
    });

    if (result.count === 0) {
      return null;
    }

    return prisma.emailDelivery.findUnique({
      where: { id },
    });
  }

  static async getRetryableDeliveries(limit: number, maxAttempts: number) {
    return prisma.emailDelivery.findMany({
      where: {
        status: { in: RETRYABLE_STATUSES },
        attempts: { lt: maxAttempts },
      },
      orderBy: { createdAt: "asc" },
      take: limit,
    });
  }

  static async markAsSent(id: string) {
    return prisma.emailDelivery.update({
      where: { id },
      data: {
        status: EmailDeliveryStatus.SENT,
        processedAt: new Date(),
        lastError: null,
      },
    });
  }

  static async markAsFailed(id: string, error: string) {
    return prisma.emailDelivery.update({
      where: { id },
      data: {
        status: EmailDeliveryStatus.FAILED,
        lastError: error,
      },
    });
  }
}
