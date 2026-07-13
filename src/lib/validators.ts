import { z } from "zod";
import { stripHtml } from "./security";

export const bookingSchema = z.object({
  projectId: z.string().min(1, "Project is required").transform(stripHtml),
  buyerName: z.string().min(2, "Your Name is required").max(100).transform(stripHtml),
  phone: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .max(20, "Phone number too long")
    .regex(/^[0-9+\s-]+$/, "Phone number can only contain digits, +, spaces, and dashes")
    .transform(stripHtml),
  college: z.string().min(2, "College name is required").max(100).transform(stripHtml),
  year: z.string().min(1, "Year is required").max(40).transform(stripHtml),
  branch: z.string().min(2, "Branch is required").max(60).transform(stripHtml),
  deliveryDays: z.enum(["2", "4", "6"]),
  bookingType: z.enum(["standard", "security"]),
  couponCode: z.string().max(50).optional().or(z.literal("")).transform((v) => v ? stripHtml(v).toUpperCase() : ""),
  notes: z
    .string()
    .max(2000)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? stripHtml(v) : v)),
  supportPlan: z.enum(["basic", "complete", "complete_call"]).default("complete"),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Name is required").max(100).transform(stripHtml),
  email: z.string().email("Valid email required").max(254).transform(stripHtml),
  message: z.string().min(10, "Tell me a bit more").max(2000).transform(stripHtml),
});

export const updateBookingStatusSchema = z.object({
  bookingId: z.string().min(1).transform(stripHtml),
  status: z.enum([
    "pending",
    "building",
    "demo_ready",
    "awaiting_payment",
    "paid",
    "delivered",
    "cancelled",
  ]),
  demoUrl: z
    .string()
    .url()
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? stripHtml(v) : v)),
});

export type BookingInput = z.infer<typeof bookingSchema>;
export type ContactInput = z.infer<typeof contactSchema>;

export const reviewSchema = z.object({
  name: z.string().min(2, "Name is required").max(100).transform(stripHtml),
  role: z.string().min(2, "Role/College is required").max(100).transform(stripHtml),
  stars: z.preprocess((val) => Number(val), z.number().int().min(1).max(5)),
  content: z.string().min(10, "Review must be at least 10 characters").max(2000).transform(stripHtml),
});

export const customBuildSchema = z.object({
  name: z.string().min(2, "Name is required").max(100).transform(stripHtml),
  email: z.string().email("Valid email required").max(254).transform(stripHtml),
  domain: z.string().min(2, "Project domain is required").max(100).transform(stripHtml),
  builtBefore: z.string().min(1, "Selection is required").max(100).transform(stripHtml),
  project: z.string().min(2, "Project title is required").max(100).transform(stripHtml),
  projectIdea: z.string().min(5, "Project idea/description is required").max(2000).transform(stripHtml),
  requirements: z.string().max(2000).optional().or(z.literal("")).transform((v) => v ? stripHtml(v) : ""),
  deadline: z.string().min(2, "Deadline/Timeline is required").max(100).transform(stripHtml),
});

