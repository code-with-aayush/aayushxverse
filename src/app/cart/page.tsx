import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users, globalSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartCheckoutForm } from "./CartCheckoutForm";

export const metadata: Metadata = {
  title: "Cart & Checkout | Aayushxverse",
  robots: { index: false, follow: false },
};

export default async function CartPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/cart");

  // Fetch dbUser profile details to pre-fill form
  const [dbUser] = await db
    .select({
      name: users.name,
      phone: users.phone,
      college: users.college,
      year: users.year,
      branch: users.branch,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  const [bookingsPausedSetting] = await db
    .select()
    .from(globalSettings)
    .where(eq(globalSettings.key, "stop_bookings"))
    .limit(1);
  const bookingsPaused = bookingsPausedSetting?.value === "true";

  const user = {
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role: (session.user as { role?: "user" | "admin" }).role || "user",
  };

  return (
    <>
      <Header user={user} />
      <main style={{ padding: "64px 0 96px" }}>
        <div className="container">
          <p className="eyebrow" style={{ marginBottom: "8px" }}>Checkout</p>
          <h1 style={{ fontFamily: "var(--display)", fontSize: "2rem", fontWeight: 600, letterSpacing: "-0.025em", marginBottom: "32px" }}>
            Your Cart
          </h1>

          <CartCheckoutForm
            dbUser={dbUser || null}
            defaultName={session.user.name || ""}
            bookingsPaused={bookingsPaused}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
