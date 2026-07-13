import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Add it to .env.local.");
}

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql, { schema: schema });

// The 7 projects currently hardcoded in src/app/page.tsx (lines 116-370).
// Kept identical so the home page renders the same after refactor.
const PROJECTS: Omit<schema.NewProject, "createdAt">[] = [
  {
    slug: "mandi-live",
    name: "Mandi Live — Crop Price Tracker",
    tagline: "Real-time mandi prices, directly to farmers",
    category: "agri",
    price: "Starts ₹1,499",
    priceAmountPaise: 149900,
    problem:
      "Farmers sell crops without knowing today's actual mandi price. Middlemen exploit this information gap and underpay them by thousands per quintal.",
    features: [
      "Search crop + location → fetch today's mandi price from government API",
      "Price trend chart for the last 30 days with highs/lows",
      "Price alert — get notified when your crop hits your target price",
      "Nearest mandi locator using map integration",
      "Hindi language support for rural accessibility",
    ],
    tech: [
      "Next.js 14",
      "data.gov.in API",
      "MongoDB",
      "Recharts",
      "Nodemailer",
      "Google Maps",
      "Vercel",
    ],
    interviewNote:
      "Government API integration, real social impact story — interviewers love this one for its purpose.",
    status: "active",
  },
  {
    slug: "pgfinder",
    name: "PGFinder — PG & Hostel Listing Platform",
    tagline: "Verified PG listings for students shifting cities",
    category: "realestate",
    price: "Starts ₹999",
    priceAmountPaise: 99900,
    problem:
      "Students shifting to new cities hunt for PGs on Facebook groups and OLX — zero verification, no filters, full of scams. There's no trusted platform for this.",
    features: [
      "Owners list PGs with photos, amenities, price, and house rules",
      "Student search with filters — gender, AC/non-AC, veg/non-veg, budget, proximity",
      "Verified badge system to build trust on listings",
      "Inquiry system + WhatsApp connect button for direct outreach",
      "Save listings and compare options side by side",
      "Map view — see all PGs plotted near your college",
    ],
    tech: [
      "Next.js 14",
      "MongoDB Atlas",
      "Cloudinary",
      "Google Maps API",
      "Clerk Auth",
      "Vercel",
    ],
    interviewNote:
      "Marketplace architecture, geolocation, media uploads — solid system design discussion material.",
    status: "active",
  },
  {
    slug: "carequeue",
    name: "CareQueue — Local Clinic Appointment System",
    tagline: "Zero-queue booking for small clinics near you",
    category: "health",
    price: "Starts ₹999",
    priceAmountPaise: 99900,
    problem:
      "Small local clinics have zero digital presence. Patients call and wait. No-shows waste slots. Zero management tools exist for independent doctors.",
    features: [
      "Doctor availability slot management with real-time booking",
      "Patient booking with auto confirmation via SMS + email",
      "Queue number system so patients know their position",
      "Clinic admin dashboard — view, manage, cancel appointments",
      "Appointment history, cancellation, and rescheduling flows",
    ],
    tech: [
      "Next.js 14",
      "MongoDB Atlas",
      "Twilio SMS",
      "Nodemailer",
      "Clerk Auth",
      "Vercel",
    ],
    interviewNote:
      "Slot conflict logic, role-based access (admin vs patient), real healthcare problem.",
    status: "active",
  },
  {
    slug: "medtrack",
    name: "MedTrack — Family Medicine & Expiry Manager",
    tagline: "Never consume an expired medicine again",
    category: "health",
    price: "Starts ₹999",
    priceAmountPaise: 99900,
    problem:
      "Every household has medicines lying around with unknown expiry dates. People consume expired tablets or throw away valid ones — hospitals and pharmacies face this at scale too.",
    features: [
      "Add medicines with expiry date, dosage schedule, and family member profiles",
      "Auto-flags medicines expiring in 7, 15, or 30 days with push/email reminders",
      "Daily reminder notifications so no dose is missed",
      "Monthly medicine cost tracking with visual breakdown",
      "Multi-user household model — manage the whole family from one account",
    ],
    tech: [
      "Next.js 14",
      "MongoDB",
      "Clerk Auth",
      "Nodemailer",
      "Web Push",
      "Recharts",
      "Vercel",
    ],
    interviewNote:
      "Notification system design, multi-user data model, real-world healthcare utility.",
    status: "active",
  },
  {
    slug: "splitsmart",
    name: "SplitSmart — Group Expense Splitter",
    tagline: "Splitwise, rebuilt for India — UPI links included",
    category: "finance",
    price: "Starts ₹999",
    priceAmountPaise: 99900,
    problem:
      "Trips with friends, roommates splitting rent, family expenses — tracking who paid what is a mess. Existing apps aren't built for Indian UPI payment flows.",
    features: [
      "Create group, add expenses, auto-split equally or custom percentage",
      "UPI deep link generation for one-tap settlements via GPay/PhonePe",
      "Complete expense history with filters and search",
      "Settle-up dashboard — see exactly who owes what to whom",
      "Export full expense report to PDF for records",
    ],
    tech: [
      "Next.js 14",
      "MongoDB",
      "Clerk Auth",
      "jsPDF",
      "UPI Deep Links",
      "Vercel",
    ],
    interviewNote:
      "Complex split logic, UPI integration, a product interviewers actually relate to.",
    status: "active",
  },
  {
    slug: "rentsafe",
    name: "RentSafe — Rental Agreement Generator",
    tagline: "Legally-valid rent agreements, ready in minutes",
    category: "legal",
    price: "Starts ₹999",
    priceAmountPaise: 99900,
    problem:
      "Landlords and tenants in India still sign handwritten or templated agreements with missing clauses. Disputes are common because nothing is standardized or e-signed.",
    features: [
      "Step-by-step agreement form (landlord, tenant, property, terms)",
      "Auto-generates a clean PDF agreement with all Indian legal clauses",
      "E-signature support for both parties",
      "Email the signed agreement copy to both parties automatically",
      "Agreement history & renewal reminders",
    ],
    tech: [
      "Next.js 14",
      "MongoDB",
      "jsPDF",
      "Nodemailer",
      "Clerk Auth",
      "Vercel",
    ],
    interviewNote:
      "PDF generation, e-signature flow, a real problem most students face personally.",
    status: "active",
  },
  {
    slug: "emiwise",
    name: "EMIwise — Loan & EMI Portfolio Tracker",
    tagline: "All your loans. One calm dashboard.",
    category: "finance",
    price: "Starts ₹999",
    priceAmountPaise: 99900,
    problem:
      "Most people juggle multiple loans — home, car, education, credit card. No single place to see total interest paid, prepayment impact, or 'what if I foreclose early?'.",
    features: [
      "Add loans with principal, rate, tenure, start date, EMI amount",
      "Auto-calculates remaining principal, total interest paid, and payoff date",
      "Prepayment simulator — see how ₹1L extra payment changes the timeline",
      "Visual breakdown of where your EMI goes (principal vs interest)",
      "Monthly email summary of all active loans",
    ],
    tech: [
      "Next.js 14",
      "MongoDB",
      "Clerk Auth",
      "Recharts",
      "Nodemailer",
      "Vercel",
    ],
    interviewNote:
      "Financial calculations, data visualization, a product with real personal value.",
    status: "active",
  },
];

const MOCK_REVIEWS = [
  {
    name: "Aman Gupta",
    role: "Placed at TCS Digital · BTech CSE, VIT",
    projectSlug: "mandi-live",
    stars: 5,
    content: "The mandi-live project was absolute gold. The examiner specifically asked about the Government API integration and price trend charting logic. Secured a perfect 10/10 in my final year viva!",
    approved: true,
  },
  {
    name: "Sneha Reddy",
    role: "Software Engineer at Cognizant · BTech IT, SRM",
    projectSlug: "pgfinder",
    stars: 5,
    content: "PGFinder got me my SRM hostel database project credit. The Google Maps API integration is extremely slick, and the codebase walkthrough video explained all the React state cycles so I had zero issues during the Viva defend.",
    approved: true,
  },
  {
    name: "Rohan Das",
    role: "Software Developer Analyst at Accenture · BTech CSE, JIIT",
    projectSlug: "splitsmart",
    stars: 5,
    content: "Highly detailed documentation. The Drizzle ORM relations and transaction locks in Splitsmart were highly appreciated by our project coordinator. Recommended to all BTech seniors.",
    approved: true,
  },
  {
    name: "Karthik Pillai",
    role: "Software Engineer at Capgemini · BTech ECE, PESIT",
    projectSlug: "carequeue",
    stars: 5,
    content: "Stuck with project code just 2 days before submission. Got CareQueue delivered, set up on my Vercel in 15 minutes, and spent the remaining time reading the doc to ace my viva. Incredible value.",
    approved: true,
  }
];

const ADMIN_EMAIL = "aayushxverse@gmail.com";

async function main() {
  console.log("Seeding projects...");

  for (const project of PROJECTS) {
    const existing = await db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.slug, project.slug))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(schema.projects).values(project);
      console.log(`  + ${project.name}`);
    } else {
      // Update in case the seed data changes between runs
      await db
        .update(schema.projects)
        .set(project)
        .where(eq(schema.projects.slug, project.slug));
      console.log(`  ~ ${project.name} (updated)`);
    }
  }

  console.log("Seeding reviews...");
  for (const review of MOCK_REVIEWS) {
    const existing = await db
      .select()
      .from(schema.reviews)
      .where(eq(schema.reviews.name, review.name))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(schema.reviews).values(review);
      console.log(`  + Review by ${review.name}`);
    } else {
      await db
        .update(schema.reviews)
        .set(review)
        .where(eq(schema.reviews.name, review.name));
      console.log(`  ~ Review by ${review.name} (updated)`);
    }
  }

  // Promote the admin user if they have signed in at least once (row will exist).
  // If they haven't, we can't create a user without a NextAuth flow, so we skip
  // and let the first sign-in create the row. The next seed run will promote them.
  const existingAdmin = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, ADMIN_EMAIL))
    .limit(1);

  if (existingAdmin.length > 0) {
    await db
      .update(schema.users)
      .set({ role: "admin" })
      .where(eq(schema.users.email, ADMIN_EMAIL));
    console.log(`  ✓ ${ADMIN_EMAIL} promoted to admin`);
  } else {
    console.log(
      `  ! ${ADMIN_EMAIL} not in users table yet. Sign in with Google once, then re-run \`npm run db:seed\` to get admin role.`
    );
  }

  console.log("Seed complete.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
