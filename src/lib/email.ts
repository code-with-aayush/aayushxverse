import { Resend } from "resend";
import { db } from "@/db";
import { bookings, projects, users } from "@/db/schema";
import { eq } from "drizzle-orm";


/**
 * Resend email client. No-op if RESEND_API_KEY is missing - the rest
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

const FROM = process.env.RESEND_FROM_EMAIL || "Aayushxverse <onboarding@resend.dev>";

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
    subject: `New booking: ${args.projectName} - ${args.userName ?? args.userEmail}`,
    html: `
      <h2>New project booking</h2>
      <table style="border-collapse:collapse">
        <tr><td style="padding:4px 12px 4px 0;font-weight:600">Buyer</td><td>${escape(args.userName ?? "-")} &lt;${escape(args.userEmail)}&gt;</td></tr>
        <tr><td style="padding:4px 12px 4px 0;font-weight:600">Phone</td><td>${escape(args.phone)}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;font-weight:600">College</td><td>${escape(args.college)} (${escape(args.year)}, ${escape(args.branch)})</td></tr>
        <tr><td style="padding:4px 12px 4px 0;font-weight:600">Project</td><td>${escape(args.projectName)} - ${escape(args.projectPrice)}</td></tr>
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
      <p>- Aayush</p>
    `,
  });
}

const PLAN_LABELS = {
  basic: "Code Only (Basic)",
  complete: "Complete",
  complete_call: "Complete + Call (Premium)",
};
const PLAN_PRICES = {
  basic: 999,
  complete: 1499,
  complete_call: 1999,
};

function renderInvoiceHtml(args: {
  booking: typeof bookings.$inferSelect;
  project: typeof projects.$inferSelect;
  user: typeof users.$inferSelect;
  isReceipt?: boolean;
  paymentId?: string;
}) {
  const { booking, project, user, isReceipt, paymentId } = args;
  const packageLabel = PLAN_LABELS[booking.supportPlan as keyof typeof PLAN_LABELS] || booking.supportPlan;
  const packagePrice = PLAN_PRICES[booking.supportPlan as keyof typeof PLAN_PRICES] || (project.priceAmountPaise / 100);
  const dFee = booking.deliveryFee / 100;
  
  const subtotal = packagePrice + dFee;
  
  let securityDiscount = 0;
  if (booking.bookingType === "security") {
    securityDiscount = Math.round(subtotal * 0.15);
  }
  
  let couponDiscount = 0;
  if (booking.couponCode && booking.couponDiscountPercent > 0) {
    couponDiscount = Math.round((subtotal - securityDiscount) * (booking.couponDiscountPercent / 100));
  }
  
  const totalAmount = booking.totalAmount ? (booking.totalAmount / 100) : (subtotal - securityDiscount - couponDiscount);
  
  let amountPaid = 0;
  const upfrontRupees = (booking.securityAmount || 0) / 100;
  if (isReceipt || booking.status === "paid" || booking.status === "delivered") {
    amountPaid = totalAmount;
  } else if (booking.securityPaid) {
    amountPaid = upfrontRupees;
  }
  
  const remainingDue = (isReceipt || booking.status === "paid" || booking.status === "delivered")
    ? 0
    : (totalAmount - (booking.securityPaid ? upfrontRupees : 0));
  
  const formattedDate = new Date(booking.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  
  const invoiceNumber = `INV-${booking.id.slice(0, 8).toUpperCase()}`;

  return `
    <div style="font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #E4E4E7; border-radius: 12px; background: #ffffff; color: #18181B;">
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <tr>
          <td>
            <h2 style="margin: 0; font-size: 20px; font-weight: 700; color: #09090B;">
              ${isReceipt || amountPaid === totalAmount ? "Payment Receipt" : "Booking Invoice"}
            </h2>
            <p style="margin: 4px 0 0 0; color: #71717A; font-size: 13px;">Invoice: <strong style="color: #27272A; font-family: monospace;">${invoiceNumber}</strong></p>
            <p style="margin: 2px 0 0 0; color: #71717A; font-size: 13px;">Date: ${formattedDate}</p>
          </td>
          <td style="text-align: right; vertical-align: top;">
            <div style="display: inline-block; padding: 4px 10px; border-radius: 9999px; font-size: 11px; font-weight: 600; ${
              isReceipt || amountPaid === totalAmount 
                ? "background: #ECFDF5; color: #065F46; border: 1px solid #A7F3D0;" 
                : amountPaid > 0 
                  ? "background: #EFF6FF; color: #1E40AF; border: 1px solid #BFDBFE;" 
                  : "background: #FFFBEB; color: #92400E; border: 1px solid #FDE68A;"
            }">
              ${isReceipt || amountPaid === totalAmount ? "PAID" : amountPaid > 0 ? "PARTIALLY PAID" : "PENDING"}
            </div>
            <div style="font-size: 14px; font-weight: 700; color: #09090B; margin-top: 8px;">Aayushxverse</div>
          </td>
        </tr>
      </table>
      
      <div style="margin-bottom: 20px; padding: 12px; background: #FAFAF9; border-radius: 8px; border: 1px solid #F3F4F6;">
        <h3 style="font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; color: #71717A; margin: 0 0 6px 0; font-family: monospace;">Billed To:</h3>
        <p style="margin: 0; font-weight: 600; font-size: 14px; color: #18181B;">${escape(booking.buyerName ?? user.name ?? "Student")}</p>
        <p style="margin: 2px 0 0 0; color: #52525B; font-size: 13px;">Email: ${escape(user.email ?? "")}</p>
        <p style="margin: 2px 0 0 0; color: #52525B; font-size: 13px;">College: ${escape(user.college ?? "-")}</p>
        <p style="margin: 2px 0 0 0; color: #52525B; font-size: 13px;">WhatsApp: ${escape(user.phone ?? "-")}</p>
      </div>
      
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <thead>
          <tr style="border-bottom: 1px solid #E4E4E7; text-align: left;">
            <th style="padding: 8px 0; color: #71717A; font-size: 11px; text-transform: uppercase; font-weight: 500;">Description</th>
            <th style="padding: 8px 0; text-align: right; color: #71717A; font-size: 11px; text-transform: uppercase; font-weight: 500;">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr style="border-bottom: 1px solid #F4F4F5;">
            <td style="padding: 10px 0; font-size: 13.5px;">
              <strong style="color: #09090B;">${escape(project.name)}</strong>
              <span style="color: #71717A; font-size: 12px; display: block; margin-top: 2px;">Support: ${packageLabel}</span>
            </td>
            <td style="text-align: right; padding: 10px 0; font-size: 13.5px; font-weight: 600; color: #18181B; vertical-align: top;">
              ₹${packagePrice.toLocaleString("en-IN")}
            </td>
          </tr>
          
          ${dFee > 0 ? `
          <tr style="border-bottom: 1px solid #F4F4F5;">
            <td style="padding: 8px 0; font-size: 13px; color: #52525B;">Delivery Charge (${booking.deliveryDays} days)</td>
            <td style="text-align: right; padding: 8px 0; font-size: 13px; font-weight: 500; color: #18181B;">
              +₹${dFee.toLocaleString("en-IN")}
            </td>
          </tr>
          ` : ""}
          
          ${booking.bookingType === "security" ? `
          <tr style="border-bottom: 1px solid #F4F4F5;">
            <td style="padding: 8px 0; font-size: 13px; color: #1D4ED8; font-weight: 500;">Security Booking Discount (15% Off)</td>
            <td style="text-align: right; padding: 8px 0; font-size: 13px; font-weight: 600; color: #1D4ED8;">
              -₹${securityDiscount.toLocaleString("en-IN")}
            </td>
          </tr>
          ` : ""}
          
          ${booking.couponCode ? `
          <tr style="border-bottom: 1px solid #F4F4F5;">
            <td style="padding: 8px 0; font-size: 13px; color: #047857; font-weight: 500;">Coupon Discount (${booking.couponCode} - ${booking.couponDiscountPercent}%)</td>
            <td style="text-align: right; padding: 8px 0; font-size: 13px; font-weight: 600; color: #047857;">
              -₹${couponDiscount.toLocaleString("en-IN")}
            </td>
          </tr>
          ` : ""}
        </tbody>
      </table>
      
      <table style="width: 100%; border-collapse: collapse; border-top: 1px solid #E4E4E7; padding-top: 12px;">
        <tr>
          <td style="padding: 4px 0; font-size: 13px; color: #71717A;">Subtotal</td>
          <td style="text-align: right; padding: 4px 0; font-size: 13px; font-weight: 500; color: #18181B;">
            ₹${(subtotal - securityDiscount - couponDiscount).toLocaleString("en-IN")}
          </td>
        </tr>
        <tr>
          <td style="padding: 4px 0; font-size: 13.5px; font-weight: 600; color: #09090B;">Total Invoice Value</td>
          <td style="text-align: right; padding: 4px 0; font-size: 14px; font-weight: 700; color: #09090B;">
            ₹${totalAmount.toLocaleString("en-IN")}
          </td>
        </tr>
        <tr>
          <td style="padding: 4px 0; font-size: 13px; color: #059669; font-weight: 500;">Amount Paid</td>
          <td style="text-align: right; padding: 4px 0; font-size: 13.5px; font-weight: 600; color: #059669;">
            ₹${amountPaid.toLocaleString("en-IN")}
          </td>
        </tr>
        <tr style="border-top: 1px solid #F4F4F5;">
          <td style="padding: 8px 0 0 0; font-size: 13.5px; font-weight: 600; color: #DC2626;">Remaining Due</td>
          <td style="text-align: right; padding: 8px 0 0 0; font-size: 14px; font-weight: 700; color: #DC2626;">
            ₹${remainingDue.toLocaleString("en-IN")}
          </td>
        </tr>
      </table>
      
      ${paymentId ? `
      <div style="margin-top: 18px; padding-top: 12px; border-top: 1px dashed #E4E4E7; font-size: 11px; color: #71717A; text-align: center;">
        Payment reference ID: <strong style="color: #27272A; font-family: monospace;">${escape(paymentId)}</strong>
      </div>
      ` : ""}
    </div>
  `;
}

export async function sendPaymentReceiptEmail(args: {
  bookingId: string;
  razorpayPaymentId?: string;
}): Promise<void> {
  const resend = getClient();
  if (!resend) return;

  const [row] = await db
    .select({ booking: bookings, project: projects, user: users })
    .from(bookings)
    .innerJoin(projects, eq(bookings.projectId, projects.id))
    .innerJoin(users, eq(bookings.userId, users.id))
    .where(eq(bookings.id, args.bookingId))
    .limit(1);

  if (!row) return;

  await resend.emails.send({
    from: FROM,
    to: row.user.email ?? "",
    subject: `Payment received - ${row.project.name}`,
    html: `
      <h2>Payment received - thank you</h2>
      <p>Hi ${escape(row.booking.buyerName ?? row.user.name ?? "there")},</p>
      <p>Your payment for <strong>${escape(row.project.name)}</strong> has been captured successfully.</p>
      <p>Your source code + setup notes will land in a follow-up email within a few hours. You'll also be added to the alumni WhatsApp group.</p>
      <br/>
      ${renderInvoiceHtml({ booking: row.booking, project: row.project, user: row.user, isReceipt: true, paymentId: args.razorpayPaymentId })}
      <p>- Aayush</p>
    `,
  });
}

export async function sendBookingConfirmationToBuyerEmail(bookingId: string): Promise<void> {
  const resend = getClient();
  if (!resend) return;

  const [row] = await db
    .select({ booking: bookings, project: projects, user: users })
    .from(bookings)
    .innerJoin(projects, eq(bookings.projectId, projects.id))
    .innerJoin(users, eq(bookings.userId, users.id))
    .where(eq(bookings.id, bookingId))
    .limit(1);

  if (!row) return;

  await resend.emails.send({
    from: FROM,
    to: row.user.email ?? "",
    subject: `Booking slot requested - ${row.project.name}`,
    html: `
      <h2>Booking Request Received</h2>
      <p>Hi ${escape(row.booking.buyerName ?? row.user.name ?? "there")},</p>
      <p>We've received your booking request for <strong>${escape(row.project.name)}</strong>.</p>
      ${row.booking.securityPaid 
        ? `<p>Your slot is secured (upfront booking payment of <strong>₹${Math.round(row.booking.securityAmount / 100)}</strong> paid)! I'll review the details and confirm shortly.</p>` 
        : `<p>This is a standard booking request. I'll review availability and confirm your slot within 24 hours.</p>`
      }
      <p>You can track the status of your build anytime in your <a href="https://aayushxverse.in/dashboard">dashboard</a>.</p>
      <br/>
      ${renderInvoiceHtml({ booking: row.booking, project: row.project, user: row.user, isReceipt: false })}
      <p>- Aayush</p>
    `,
  });
}

export async function sendInquiryStatusEmail(args: {
  name: string;
  email: string;
  message: string;
  status: "accepted" | "declined";
}): Promise<void> {
  const resend = getClient();
  if (!resend) return;

  const subject = args.status === "accepted" 
    ? `✅ Update regarding your inquiry - Aayushxverse` 
    : `Update regarding your inquiry - Aayushxverse`;

  const html = args.status === "accepted"
    ? `
      <h2>Great news! Your inquiry has been accepted.</h2>
      <p>Hi ${escape(args.name)},</p>
      <p>I have reviewed your message/request and would love to help you build it.</p>
      <p><strong>Your Inquiry Details:</strong></p>
      <blockquote style="border-left:3px solid #E4E4E7;padding-left:14px;color:#52525B;margin:16px 0">${escape(args.message).replace(/\n/g, "<br>")}</blockquote>
      <p>I will reach out to you shortly via email or WhatsApp to discuss the next steps.</p>
      <p>- Aayush</p>
    `
    : `
      <h2>Update regarding your inquiry</h2>
      <p>Hi ${escape(args.name)},</p>
      <p>Thank you for reaching out to Aayushxverse.</p>
      <p>Unfortunately, I am unable to accept your custom request or inquiry at this time due to slot limitations.</p>
      <p><strong>Your Inquiry Details:</strong></p>
      <blockquote style="border-left:3px solid #E4E4E7;padding-left:14px;color:#52525B;margin:16px 0">${escape(args.message).replace(/\n/g, "<br>")}</blockquote>
      <p>You are welcome to browse the catalog for other pre-built options or reach out in the future.</p>
      <p>Best of luck with your college preparations!</p>
      <p>- Aayush</p>
    `;

  await resend.emails.send({
    from: FROM,
    to: args.email,
    subject: subject,
    html: html,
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
    subject: `Booking Cancelled: ${args.projectName} - ${args.userName ?? args.userEmail}`,
    html: `
      <h2>Project Booking Cancelled</h2>
      <p><strong>Booking ID:</strong> ${escape(args.bookingId)}</p>
      <p><strong>Project:</strong> ${escape(args.projectName)}</p>
      <p><strong>User:</strong> ${escape(args.userName ?? "-")} &lt;${escape(args.userEmail)}&gt;</p>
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

  const dashboard = args.dashboardUrl ?? "https://aayushxverse.in/dashboard";

  await resend.emails.send({
    from: FROM,
    to: args.userEmail,
    subject: `✅ Booking confirmed - ${args.projectName}`,
    html: `
      <h2>Your booking is confirmed!</h2>
      <p>Hi ${escape(args.userName ?? "there")},</p>
      <p>Great news - your booking for <strong>${escape(args.projectName)}</strong> has been <strong>confirmed</strong>.</p>
      <p>I’ll start working on your build shortly and will reach out on WhatsApp once the demo is ready (usually within a few days).</p>
      <p><a href="${dashboard}" style="display:inline-block;background:#0A0A0B;color:#fff;padding:12px 22px;border-radius:9px;text-decoration:none;font-weight:500">Track your booking →</a></p>
      <p>- Aayush</p>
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

  const dashboard = args.dashboardUrl ?? "https://aayushxverse.in/dashboard";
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
      <p>- Aayush</p>
    `,
  });
}

function escape(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export async function sendDeliveryEmail(args: {
  userName: string | null;
  userEmail: string;
  projectName: string;
  dashboardUrl?: string;
}): Promise<void> {
  const resend = getClient();
  if (!resend || !args.userEmail) return;
  const dashboard = args.dashboardUrl ?? "https://aayushxverse.in/dashboard";

  await resend.emails.send({
    from: FROM,
    to: args.userEmail,
    subject: "Your " + args.projectName + " is ready",
    html:
      "<h2>Your project has been delivered</h2>" +
      "<p>Hi " + escape(args.userName ?? "there") + ",</p>" +
      "<p>Your <strong>" + escape(args.projectName) + "</strong> delivery is ready. Open your dashboard to access the source code, links, and setup notes.</p>" +
      "<p><a href=\"" + dashboard + "\" style=\"display:inline-block;background:#0A0A0B;color:#fff;padding:12px 22px;border-radius:9px;text-decoration:none;font-weight:500\">Open dashboard</a></p>" +
      "<p>- Aayush</p>",
  });
}