import nodemailer from "nodemailer";

/** Sends through SMTP when it is configured. Returns false when no mail was sent. */
export async function sendMail(to: string, subject: string, text: string): Promise<boolean> {
  const { SMTP_URL, MAIL_FROM } = process.env;
  if (!SMTP_URL || !MAIL_FROM) {
    if (process.env.NODE_ENV === "production") console.error("[mail] SMTP_URL and MAIL_FROM are not set, so no mail was sent.");
    return false;
  }
  try {
    await nodemailer.createTransport(SMTP_URL).sendMail({ from: MAIL_FROM, to, subject, text });
    return true;
  } catch (e) {
    // The address and link are personal, so only the error type is logged.
    console.error("[mail] sending failed:", e instanceof Error ? e.name : "unknown");
    return false;
  }
}

/** Links use a configured address, because the Host header can be forged. */
export const appUrl = (path: string) => new URL(path, process.env.APP_URL ?? "http://localhost:3000").toString();
