import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { bookings, projects, users, contactDms, reviews, coupons, globalSettings, bookingDeliveryItems, resources, notes, posts } from "@/db/schema";
import { eq, desc, asc } from "drizzle-orm";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AdminDashboard } from "./AdminDashboard";

export const metadata: Metadata = {
  title: "Admin Panel | Aayushxverse",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user) redirect("/login?callbackUrl=/admin");
  if (role !== "admin") {
    return (
      <>
        <Header user={{ name: session.user.name, email: session.user.email, image: session.user.image, role: role as "user" | "admin" }} />
        <main style={{ padding: "80px 0" }}>
          <div className="container container--narrow" style={{ textAlign: "center" }}>
            <h1 style={{ fontFamily: "var(--display)", fontSize: "1.6rem", fontWeight: 600 }}>Admin only</h1>
            <p style={{ color: "var(--text-soft)", marginTop: "12px" }}>
              You don&apos;t have permission to view this page.
            </p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // 1. Fetch bookings
  const rows = await db
    .select({ booking: bookings, project: projects, user: users })
    .from(bookings)
    .innerJoin(projects, eq(bookings.projectId, projects.id))
    .innerJoin(users, eq(bookings.userId, users.id))
    .orderBy(desc(bookings.createdAt));

  const deliveryItemsData = await db
    .select()
    .from(bookingDeliveryItems)
    .orderBy(asc(bookingDeliveryItems.sortOrder));

  const deliveryItemsByBooking: Record<string, typeof deliveryItemsData> = {};
  for (const item of deliveryItemsData) {
    (deliveryItemsByBooking[item.bookingId] ??= []).push(item);
  }

  for (const row of rows) {
    if (row.booking.status === "paid" && deliveryItemsByBooking[row.booking.id]?.length) {
      row.booking.status = "delivered";
      void db.update(bookings).set({ status: "delivered" }).where(eq(bookings.id, row.booking.id));
    }
  }
  // 2. Fetch inquiries
  const inquiries = await db
    .select()
    .from(contactDms)
    .orderBy(desc(contactDms.createdAt));

  // 3. Fetch reviews
  const reviewsData = await db
    .select()
    .from(reviews)
    .orderBy(desc(reviews.createdAt));

  // 4. Fetch coupons
  const couponsData = await db
    .select()
    .from(coupons)
    .orderBy(desc(coupons.createdAt));

  // 5. Fetch all projects (all statuses for admin management)
  const projectsData = await db
    .select()
    .from(projects)
    .orderBy(asc(projects.name));

  const [resourcesData, notesData, postsData] = await Promise.all([
    db.select().from(resources).orderBy(desc(resources.createdAt)),
    db.select().from(notes).orderBy(desc(notes.createdAt)),
    db.select().from(posts).orderBy(desc(posts.createdAt)),
  ]);

  const [bookingsPausedSetting] = await db
    .select()
    .from(globalSettings)
    .where(eq(globalSettings.key, "stop_bookings"))
    .limit(1);
  const bookingsPaused = bookingsPausedSetting?.value === "true";

  return (
    <>
      <Header user={{ name: session.user.name, email: session.user.email, image: session.user.image, role: "admin" }} />
      <main style={{ padding: "48px 0 96px" }}>
        <div className="container">
          <p className="eyebrow" style={{ marginBottom: "8px" }}>Admin Panel</p>
          <h1 style={{ fontFamily: "var(--display)", fontSize: "2rem", fontWeight: 600, letterSpacing: "-0.025em", marginBottom: "8px" }}>
            Management Portal
          </h1>
          <p style={{ color: "var(--text-soft)", fontSize: "15.5px", marginBottom: "32px" }}>
            Manage bookings, projects, coupons, and customer feedback.
          </p>

          <AdminDashboard
            bookings={rows}
            deliveryItemsByBooking={deliveryItemsByBooking}
            inquiries={inquiries}
            reviews={reviewsData}
            coupons={couponsData}
            projects={projectsData}
            resources={resourcesData}
            notes={notesData}
            posts={postsData}
            bookingsPaused={bookingsPaused}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
