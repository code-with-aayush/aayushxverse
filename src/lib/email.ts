import { Resend } from "resend";

/**
 * Resend email client. No-op if RESEND_API_KEY is missing — the rest
 * of the app keeps working. Once you set the env var, the emails
 * start going out without any code changes.
 */

let client: Resend | null = null;
function getClient() {
  if (client) return client;
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  client = new Resend(key);
  return client;
}

const FROM = process.env.RESEND_FROM_EMAIL || "DevProjects <onboarding@resend.dev>";

export async function sendNewBookingEmail(args: {
  userName: string | null;
  userEmail: string;
  projectName: string;
  projectPrice: string;
  phone: string;
  college: string;
  year: string;
  branch: string;
  notes?: string;
}): Promise<void> {
  const resend = getClient();
  if (!resend) return;
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || "aayushxverse@gmail.com";

  await resend.emails.send({
    from: FROM,
    to: adminEmail,
    subject: `New booking: ${args.projectName} — ${args.userName ?? args.userEmail}`,
    html: `
      <h2>New project booking</h2>
      <table style="border-collapse:collapse">
        <tr><td style="padding:4px 12px 4px 0;font-weight:600">Buyer</td><td>${escape(args.userName ?? "—")} &lt;${escape(args.userEmail)}&gt;</td></tr>
        <tr><td style="padding:4px 12px 4px 0;font-weight:600">Phone</td><td>${escape(args.phone)}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;font-weight:600">College</td><td>${escape(args.college)} (${escape(args.year)}, ${escape(args.branch)})</td></tr>
        <tr><td style="padding:4px 12px 4px 0;font-weight:600">Project</td><td>${escape(args.projectName)} — ${escape(args.projectPrice)}</td></tr>
        ${args.notes ? `<tr><td style="padding:4px 12px 4px 0;font-weight:600;vertical-align:top">Notes</td><td>${escape(args.notes)}</td></tr>` : ""}
      </table>
    `,
  });
}

export async function sendDemoReadyEmail(args: {
  userName: string | null;
  userEmail: string;
  projectName: string;
  demoUrl: string;
  totalAmountPaise: number;
}): Promise<void> {
  const resend = getClient();
  if (!resend) return;
  const rupees = (args.totalAmountPaise / 100).toFixed(0);

  await resend.emails.send({
    from: FROM,
    to: args.userEmail,
    subject: `Your ${args.projectName} demo is ready`,
    html: `
      <h2>Your demo is live</h2>
      <p>Hi ${escape(args.userName ?? "there")},</p>
      <p>The build for <strong>${escape(args.projectName)}</strong> is done. Take a look:</p>
      <p><a href="${args.demoUrl}" style="display:inline-block;background:#0A0A0B;color:#fff;padding:12px 22px;border-radius:9px;text-decoration:none;font-weight:500">View live demo →</a></p>
      <p>Once you've reviewed the demo and are happy with it, the next step is payment of <strong>₹${rupees}</strong>. You'll find the payment link in your dashboard.</p>
      <p>— Aayush</p>
    `,
  });
}

export async function sendPaymentReceiptEmail(args: {
  userName: string;
  userEmail: string;
  projectName: string;
  amountPaise: number;
  razorpayPaymentId?: string;
}): Promise<void> {
  const resend = getClient();
  if (!resend) return;
  const rupees = (args.amountPaise / 100).toFixed(0);

  await resend.emails.send({
    from: FROM,
    to: args.userEmail,
    subject: `Payment received — ${args.projectName}`,
    html: `
      <h2>Payment received — thank you</h2>
      <p>Hi ${escape(args.userName)},</p>
      <p>Your payment of <strong>₹${rupees}</strong> for <strong>${escape(args.projectName)}</strong> has been captured${args.razorpayPaymentId ? ` (ref ${escape(args.razorpayPaymentId)})` : ""}.</p>
      <p>Your source code + setup notes will land in a follow-up email within a few hours. You'll also be added to the alumni WhatsApp group.</p>
      <p>— Aayush</p>
    `,
  });
}

export async function sendContactEmail(args: {
  name: string;
  email: string;
  message: string;
}): Promise<void> {
  const resend = getClient();
  if (!resend) return;
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || "aayushxverse@gmail.com";

  await resend.emails.send({
    from: FROM,
    to: adminEmail,
    replyTo: args.email,
    subject: `Contact form: ${args.name}`,
    html: `
      <h2>New contact form message</h2>
      <p><strong>${escape(args.name)}</strong> &lt;${escape(args.email)}&gt;</p>
      <blockquote style="border-left:3px solid #E7E5E0;padding-left:14px;color:#52525B;margin:16px 0">${escape(args.message).replace(/\n/g, "<br>")}</blockquote>
    `,
  });
}

export async function sendCancellationEmail(args: {
  userName: string | null;
  userEmail: string;
  projectName: string;
  bookingId: string;
}): Promise<void> {
  const resend = getClient();
  if (!resend) return;
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || "aayushxverse@gmail.com";

  await resend.emails.send({
    from: FROM,
    to: adminEmail,
    subject: `Booking Cancelled: ${args.projectName} — ${args.userName ?? args.userEmail}`,
    html: `
      <h2>Project Booking Cancelled</h2>
      <p><strong>Booking ID:</strong> ${escape(args.bookingId)}</p>
      <p><strong>Project:</strong> ${escape(args.projectName)}</p>
      <p><strong>User:</strong> ${escape(args.userName ?? "—")} &lt;${escape(args.userEmail)}&gt;</p>
    `,
  });
}

export async function sendBookingConfirmedEmail(args: {
  userName: string | null;
  userEmail: string;
  projectName: string;
  dashboardUrl?: string;
}): Promise<void> {
  const resend = getClient();
  if (!resend) return;

  const dashboard = args.dashboardUrl ?? "https://devprojects.in/dashboard";

  await resend.emails.send({
    from: FROM,
    to: args.userEmail,
    subject: `✅ Booking confirmed — ${args.projectName}`,
    html: `
      <h2>Your booking is confirmed!</h2>
      <p>Hi ${escape(args.userName ?? "there")},</p>
      <p>Great news — your booking for <strong>${escape(args.projectName)}</strong> has been <strong>confirmed</strong>.</p>
      <p>I’ll start working on your build shortly and will reach out on WhatsApp once the demo is ready (usually within a few days).</p>
      <p><a href="${dashboard}" style="display:inline-block;background:#0A0A0B;color:#fff;padding:12px 22px;border-radius:9px;text-decoration:none;font-weight:500">Track your booking →</a></p>
      <p>— Aayush</p>
    `,
  });
}

export async function sendBookingRejectedEmail(args: {
  userName: string | null;
  userEmail: string;
  projectName: string;
  reason?: string;
  dashboardUrl?: string;
}): Promise<void> {
  const resend = getClient();
  if (!resend) return;

  const dashboard = args.dashboardUrl ?? "https://devprojects.in/dashboard";
  const reasonHtml = args.reason
    ? `<p><strong>Reason:</strong> ${escape(args.reason)}</p>`
    : "<p>Unfortunately no slots are available right now for this project.</p>";

  await resend.emails.send({
    from: FROM,
    to: args.userEmail,
    subject: `Re: Your booking request for ${args.projectName}`,
    html: `
      <h2>Booking not confirmed</h2>
      <p>Hi ${escape(args.userName ?? "there")},</p>
      <p>Thank you for your interest in <strong>${escape(args.projectName)}</strong>. Unfortunately I’m unable to confirm this booking at this time.</p>
      ${reasonHtml}
      <p>Your booking has been cancelled. You’re welcome to browse other available projects or reach out to discuss alternatives.</p>
      <p><a href="${dashboard}" style="display:inline-block;background:#0A0A0B;color:#fff;padding:12px 22px;border-radius:9px;text-decoration:none;font-weight:500">View dashboard →</a></p>
      <p>— Aayush</p>
    `,
  });
}

function escape(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
