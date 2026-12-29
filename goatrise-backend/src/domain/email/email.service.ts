import nodemailer from "nodemailer";
import { getSmtpConfig } from "../../core/env.js";

type SendEmailInput = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

let transporter: ReturnType<typeof createSmtpTransport> | undefined;

export async function sendEmail({ to, subject, text, html }: SendEmailInput): Promise<void> {
  transporter ??= createSmtpTransport();
  await transporter.sendMail({ to, subject, text, html });
}

function createSmtpTransport() {
  const { host, port, user, pass, from } = getSmtpConfig();
  const secure = port === 465;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    requireTLS: !secure,
    auth: { user, pass },
    pool: true,
    maxConnections: 2,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 30_000
  }, { from });
}
