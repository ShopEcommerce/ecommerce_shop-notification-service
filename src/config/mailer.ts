import nodemailer from "nodemailer";
import dotenv from "dotenv";
import pino from "pino";

dotenv.config();

const logger = pino({ name: "MailService" });

const smtpHost = process.env.SMTP_HOST || "localhost";
const smtpPort = Number(process.env.SMTP_PORT || 1025);
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;

let mailerReady = false;
let lastCheckedAt: string | null = null;
let lastError: string | null = null;

const transportOptions: any = {
  host: smtpHost,
  port: smtpPort,
  secure: false,
};

if (smtpUser && smtpPass) {
  transportOptions.auth = {
    user: smtpUser,
    pass: smtpPass,
  };
}

export const transporter = nodemailer.createTransport({
  ...transportOptions,
});

export const verifyMailerConnection = async () => {
  try {
    await transporter.verify();
    mailerReady = true;
    lastCheckedAt = new Date().toISOString();
    lastError = null;
    logger.info(`[MailService] SMTP ready (${smtpHost}:${smtpPort})`);
    return true;
  } catch (error: any) {
    mailerReady = false;
    lastCheckedAt = new Date().toISOString();
    lastError = error?.message || "Unknown SMTP error";
    logger.error(
      { err: error },
      `[MailService] SMTP connection failed (${smtpHost}:${smtpPort})`,
    );
    return false;
  }
};

export const getMailerStatus = () => ({
  ready: mailerReady,
  host: smtpHost,
  port: smtpPort,
  lastCheckedAt,
  lastError,
});

if (process.env.NODE_ENV !== "test") {
  void verifyMailerConnection();
}
