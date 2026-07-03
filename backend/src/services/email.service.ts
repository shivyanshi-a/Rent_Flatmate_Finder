import nodemailer from "nodemailer";
import { env } from "../config/env";
import { logger } from "../utils/logger";

const transporter = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST, port: env.SMTP_PORT, secure: env.SMTP_SECURE,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined
    })
  : null;

export async function sendEmail(to: string, subject: string, text: string) {
  if (!transporter) {
    logger.debug({ to, subject }, "SMTP not configured; email skipped");
    return;
  }
  try {
    await transporter.sendMail({ from: env.EMAIL_FROM, to, subject, text });
  } catch (error) {
    logger.error({ err: error, to }, "Email delivery failed");
  }
}
