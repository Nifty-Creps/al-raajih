import nodemailer, { type Transporter } from "nodemailer";
import { logger } from "./logger";

type CourseEmail = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

/**
 * Sends the app's emails (confirm address, reset password, invitations,
 * lesson notices) over SMTP. Works with a Gmail account (app password),
 * Resend, Brevo or any other SMTP service.
 *
 * Env: SMTP_HOST, SMTP_PORT (default 465), SMTP_USER, SMTP_PASS,
 *      EMAIL_FROM (e.g. "Al-Raajih Institute <hello@example.com>"; defaults to SMTP_USER)
 */
let transporter: Transporter | null = null;

function mailer(): Transporter {
  if (transporter) return transporter;
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, "");
  if (!host || !user || !pass) {
    throw new Error("Email is not set up: SMTP_HOST, SMTP_USER and SMTP_PASS are required.");
  }
  const port = Number(process.env.SMTP_PORT || 465);
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return transporter;
}

function safeMimeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export async function sendCourseEmail(message: CourseEmail): Promise<void> {
  const from = process.env.EMAIL_FROM?.trim() || `Al-Raajih Institute <${process.env.SMTP_USER?.trim()}>`;
  try {
    await mailer().sendMail({
      from,
      to: safeMimeHeader(message.to),
      subject: safeMimeHeader(message.subject),
      text: message.text,
      html: message.html,
    });
  } catch (error) {
    logger.warn({ err: error }, "Course email delivery failed");
    throw new Error("Email delivery failed.");
  }
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function getAppOrigin(request: {
  get(name: string): string | undefined;
  protocol: string;
}): string {
  const origin = request.get("origin");
  const forwardedHost = request.get("x-forwarded-host")?.split(",")[0]?.trim();
  const requestHost = forwardedHost ?? request.get("host");

  if (origin) {
    const parsedOrigin = new URL(origin);
    if (parsedOrigin.protocol !== "https:" && parsedOrigin.protocol !== "http:") {
      throw new Error("Invalid request origin.");
    }
    if (requestHost && parsedOrigin.host.toLowerCase() !== requestHost.toLowerCase()) {
      throw new Error("Request origin does not match this app.");
    }
    return parsedOrigin.origin;
  }

  if (!requestHost) {
    throw new Error("Could not determine the application host.");
  }
  const forwardedProtocol = request.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const protocol = forwardedProtocol === "https" ? "https" : request.protocol;
  return `${protocol}://${requestHost}`;
}