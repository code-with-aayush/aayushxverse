// src/lib/fallback-projects.ts
import type { Project } from "@/db/schema";

export const FALLBACK_PROJECTS: Project[] = [
  {
    id: "fb-1",
    slug: "mandi-live",
    name: "Mandi Live — Crop Price Tracker",
    tagline: "Real-time mandi prices, directly to farmers",
    category: "agri",
    price: "Starts ₹1,600",
    priceAmountPaise: 160000,
    problem: "Farmers sell crops without knowing today's actual mandi price. Middlemen exploit this information gap and underpay them by thousands per quintal.",
    features: [
      "Search crop + location → fetch today's mandi price from government API",
      "Price trend chart for the last 30 days with highs/lows",
      "Price alert — get notified when your crop hits your target price",
      "Nearest mandi locator using map integration",
      "Hindi language support for rural accessibility"
    ],
    tech: ["Next.js 14", "data.gov.in API", "MongoDB", "Recharts", "Nodemailer", "Google Maps", "Vercel"],
    interviewNote: "Government API integration, real social impact story — interviewers love this one for its purpose.",
    status: "active",
    projectType: "major",
    maxSlots: null,
    mediaUrl: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z")
  },
  {
    id: "fb-2",
    slug: "pgfinder",
    name: "PGFinder — PG & Hostel Listing Platform",
    tagline: "Verified PG listings for students shifting cities",
    category: "realestate",
    price: "Starts ₹1,000",
    priceAmountPaise: 100000,
    problem: "Students shifting to new cities hunt for PGs on Facebook groups and OLX — zero verification, no filters, full of scams. There's no trusted platform for this.",
    features: [
      "Owners list PGs with photos, amenities, price, and house rules",
      "Student search with filters — gender, AC/non-AC, veg/non-veg, budget, proximity",
      "Verified badge system to build trust on listings",
      "Inquiry system + WhatsApp connect button for direct outreach",
      "Save listings and compare options side by side",
      "Map view — see all PGs plotted near your college"
    ],
    tech: ["Next.js 14", "MongoDB Atlas", "Cloudinary", "Google Maps API", "Clerk Auth", "Vercel"],
    interviewNote: "Marketplace architecture, geolocation, media uploads — solid system design discussion material.",
    status: "active",
    projectType: "major",
    maxSlots: null,
    mediaUrl: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z")
  },
  {
    id: "fb-3",
    slug: "carequeue",
    name: "CareQueue — Local Clinic Appointment System",
    tagline: "Zero-queue booking for small clinics near you",
    category: "health",
    price: "Starts ₹1,000",
    priceAmountPaise: 100000,
    problem: "Small local clinics have zero digital presence. Patients call and wait. No-shows waste slots. Zero management tools exist for independent doctors.",
    features: [
      "Doctor availability slot management with real-time booking",
      "Patient booking with auto confirmation via SMS + email",
      "Queue number system so patients know their position",
      "Clinic admin dashboard — view, manage, cancel appointments",
      "Appointment history, cancellation, and rescheduling flows"
    ],
    tech: ["Next.js 14", "MongoDB Atlas", "Twilio SMS", "Nodemailer", "Clerk Auth", "Vercel"],
    interviewNote: "Slot conflict logic, role-based access (admin vs patient), real healthcare problem.",
    status: "active",
    projectType: "major",
    maxSlots: null,
    mediaUrl: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z")
  },
  {
    id: "fb-4",
    slug: "medtrack",
    name: "MedTrack — Family Medicine & Expiry Manager",
    tagline: "Never consume an expired medicine again",
    category: "health",
    price: "Starts ₹1,000",
    priceAmountPaise: 100000,
    problem: "Every household has medicines lying around with unknown expiry dates. People consume expired tablets or throw away valid ones — hospitals and pharmacies face this at scale too.",
    features: [
      "Add medicines with expiry date, dosage schedule, and family member profiles",
      "Auto-flags medicines expiring in 7, 15, or 30 days with push/email reminders",
      "Daily reminder notifications so no dose is missed",
      "Monthly medicine cost tracking with visual breakdown",
      "Multi-user household model — manage the whole family from one account"
    ],
    tech: ["Next.js 14", "MongoDB", "Clerk Auth", "Nodemailer", "Web Push", "Recharts", "Vercel"],
    interviewNote: "Notification system design, multi-user data model, real-world healthcare utility.",
    status: "active",
    projectType: "mini",
    maxSlots: null,
    mediaUrl: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z")
  },
  {
    id: "fb-5",
    slug: "splitsmart",
    name: "SplitSmart — Group Expense Splitter",
    tagline: "Splitwise, rebuilt for India — UPI links included",
    category: "finance",
    price: "Starts ₹1,000",
    priceAmountPaise: 100000,
    problem: "Trips with friends, roommates splitting rent, family expenses — tracking who paid what is a mess. Existing apps aren't built for Indian UPI payment flows.",
    features: [
      "Create group, add expenses, auto-split equally or custom percentage",
      "UPI deep link generation for one-tap settlements via GPay/PhonePe",
      "Complete expense history with filters and search",
      "Settle-up dashboard — see exactly who owes what to whom",
      "Export full expense report to PDF for records"
    ],
    tech: ["Next.js 14", "MongoDB", "Clerk Auth", "jsPDF", "UPI Deep Links", "Vercel"],
    interviewNote: "Complex split logic, UPI integration, a product interviewers actually relate to.",
    status: "active",
    projectType: "major",
    maxSlots: null,
    mediaUrl: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z")
  },
  {
    id: "fb-6",
    slug: "rentsafe",
    name: "RentSafe — Rental Agreement Generator",
    tagline: "Legally-valid rent agreements, ready in minutes",
    category: "legal",
    price: "Starts ₹1,000",
    priceAmountPaise: 100000,
    problem: "Landlords and tenants in India still sign handwritten or templated agreements with missing clauses. Disputes are common because nothing is standardized or e-signed.",
    features: [
      "Step-by-step agreement form (landlord, tenant, property, terms)",
      "Auto-generates a clean PDF agreement with all Indian legal clauses",
      "E-signature support for both parties",
      "Email the signed agreement copy to both parties automatically",
      "Agreement history & renewal reminders"
    ],
    tech: ["Next.js 14", "MongoDB", "jsPDF", "Nodemailer", "Clerk Auth", "Vercel"],
    interviewNote: "PDF generation, e-signature flow, a real problem most students face personally.",
    status: "active",
    projectType: "mini",
    maxSlots: null,
    mediaUrl: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z")
  },
  {
    id: "fb-7",
    slug: "emiwise",
    name: "EMIwise — Loan & EMI Portfolio Tracker",
    tagline: "All your loans. One calm dashboard.",
    category: "finance",
    price: "Starts ₹1,000",
    priceAmountPaise: 100000,
    problem: "Most people juggle multiple loans — home, car, education, credit card. No single place to see total interest paid, prepayment impact, or 'what if I foreclose early?'.",
    features: [
      "Add loans with principal, rate, tenure, start date, EMI amount",
      "Auto-calculates remaining principal, total interest paid, and payoff date",
      "Prepayment simulator — see how ₹1L extra payment changes the timeline",
      "Visual breakdown of where your EMI goes (principal vs interest)",
      "Monthly email summary of all active loans"
    ],
    tech: ["Next.js 14", "MongoDB", "Clerk Auth", "Recharts", "Nodemailer", "Vercel"],
    interviewNote: "Financial calculations, data visualization, a product with real personal value.",
    status: "active",
    projectType: "mini",
    maxSlots: null,
    mediaUrl: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z")
  }
];
