import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM = process.env.RESEND_FROM_EMAIL ?? "Directory <onboarding@resend.dev>";

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject: "Reset your neighborhood directory password",
    html: `
      <p>Hi,</p>
      <p>Someone requested a password reset for your neighborhood directory account.</p>
      <p>
        <a href="${resetUrl}" style="display:inline-block;padding:10px 20px;background:#000;color:#fff;text-decoration:none;border-radius:6px;">
          Reset password
        </a>
      </p>
      <p>This link expires in 1 hour. If you didn't request this, you can ignore this email.</p>
    `,
    text: `Reset your neighborhood directory password\n\nClick the link below to reset your password:\n${resetUrl}\n\nThis link expires in 1 hour. If you didn't request this, you can ignore this email.`,
  });
  if (error) {
    console.error("Resend delivery failed:", error.name, error.message);
    throw new Error(`${error.name}: ${error.message}`);
  }
}

export async function sendSignInCodeEmail(to: string, code: string) {
  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject: `Your neighborhood directory sign-in code: ${code}`,
    html: `
      <p>Hi,</p>
      <p>Use this code to sign in to the neighborhood directory:</p>
      <p style="font-size:28px;font-weight:600;letter-spacing:6px;">${code}</p>
      <p>This code expires in 10 minutes. If you didn't request it, you can ignore this email.</p>
    `,
    text: `Your neighborhood directory sign-in code: ${code}\n\nThis code expires in 10 minutes. If you didn't request it, you can ignore this email.`,
  });
  if (error) {
    console.error("Resend delivery failed:", error.name, error.message);
    throw new Error(`${error.name}: ${error.message}`);
  }
}
