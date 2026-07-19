import { transporter } from "../config/mailer";
import pino from "pino";

const logger = pino();
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

export class EmailService {
  static async sendVerificationEmail(email: string, verificationToken: string) {
    const verifyLink = `${FRONTEND_URL}/verify-email?token=${verificationToken}`;

    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Teleshop" <noreply@teleshop.com>',
      to: email,
      subject: "Teleshop - Verify Your Email Address",
      html: `
        <h2>Hello,</h2>
        <p>Thank you for registering an account (<strong>${email}</strong>) at Teleshop.</p>
        <p>Please verify your email address to activate your account.</p>
        <br/>
        <a href="${verifyLink}" style="padding: 10px 20px; background-color: #28a745; color: white; text-decoration: none; border-radius: 5px;">Verify Email</a>
        <br/><br/>
        <p><i>If you did not create this account, you can safely ignore this email.</i></p>
      `,
    };

    try {
      const info = await transporter.sendMail(mailOptions);
      logger.info(
        { to: email, messageId: info.messageId },
        "[Email] Sent verification email",
      );
    } catch (error) {
      logger.error(
        { err: error, to: email },
        "[Email] Failed to send verification email",
      );
      throw error;
    }
  }

  static async sendPasswordResetEmail(email: string, resetToken: string) {
    const resetLink = `${FRONTEND_URL}/reset-password?token=${resetToken}`;

    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Teleshop" <noreply@teleshop.com>',
      to: email,
      subject: "Teleshop - Password Reset Request",
      html: `
        <h2>Password Reset Request</h2>
        <p>We have received a request to reset the password for the account <strong>${email}</strong>.</p>
        <p>Please click the button below to proceed with the password reset. This link will expire in 15 minutes.</p>
        <br/>
        <a href="${resetLink}" style="padding: 10px 20px; background-color: #dc3545; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a>
        <br/><br/>
        <p><i>If you did not request a password reset, please ignore this email. Your account remains secure.</i></p>
      `,
    };

    try {
      const info = await transporter.sendMail(mailOptions);
      logger.info(
        { to: email, messageId: info.messageId },
        "[Email] Sent password reset email",
      );
    } catch (error) {
      logger.error(
        { err: error, to: email },
        "[Email] Failed to send password reset email",
      );
      throw error;
    }
  }
}
