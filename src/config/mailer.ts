import nodemailer from "nodemailer";
import dotenv from "dotenv";
import pino from "pino";

dotenv.config();

const logger = pino({ name: "MailService" });

const smtpHost = process.env.SMTP_HOST || "localhost";
const smtpPort = Number(process.env.SMTP_PORT || 1025);
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;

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

if (process.env.NODE_ENV !== "test") {
  transporter.verify((error, success) => {
    if (error) {
      logger.error(
        { err: error },
        `[MailService] SMTP connection failed (${smtpHost}:${smtpPort})`,
      );
      return;
    }

    if (success) {
      logger.info(`[MailService] SMTP ready (${smtpHost}:${smtpPort})`);
    }
  });
}
