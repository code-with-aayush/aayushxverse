"use client";

import { useState, useTransition } from "react";
import { validateCouponCode } from "@/app/admin/actions";
import { createBooking } from "../actions";

type Project = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  price: string;
  priceAmountPaise: number;
};

type DbUser = {
  name: string | null;
  phone: string | null;
  college: string | null;
  year: string | null;
  branch: string | null;
} | null;

type Props = {
  project: Project;
  dbUser: DbUser;
  defaultName: string;
  bookingsPaused?: boolean;
};

export function BookingForm({ project, dbUser, defaultName, bookingsPaused = false }: Props) {
  const [buyerName, setBuyerName] = useState(dbUser?.name || defaultName || "");
  const [phone, setPhone] = useState(dbUser?.phone || "");
  const [college, setCollege] = useState(dbUser?.college || "");
  const [year, setYear] = useState(dbUser?.year || "");
  const [branch, setBranch] = useState(dbUser?.branch || "");
  const [deliveryDays, setDeliveryDays] = useState("6");
  const [bookingType, setBookingType] = useState<"standard" | "security">("standard");
  const [upiId, setUpiId] = useState("");
  const [notes, setNotes] = useState("");

  // Coupon state
  const [couponInput, setCouponInput] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  const [isPending, startTransition] = useTransition();

  // Modal / Confirm state
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculations
  const basePrice = project.priceAmountPaise / 100;
  const deliveryDaysNum = Number(deliveryDays);
  const deliveryFee = deliveryDaysNum === 2 ? 500 : deliveryDaysNum === 4 ? 100 : 0;
  const subtotal = basePrice + deliveryFee;

  let securityDiscountAmount = 0;
  let discountedAfterSecurity = subtotal;
  if (bookingType === "security") {
    securityDiscountAmount = Math.round(subtotal * 0.15);
    discountedAfterSecurity = subtotal - securityDiscountAmount;
  }

  let couponDiscountAmount = 0;
  let finalTotal = discountedAfterSecurity;
  if (couponCode && couponDiscount > 0) {
    couponDiscountAmount = Math.round(discountedAfterSecurity * (couponDiscount / 100));
    finalTotal = discountedAfterSecurity - couponDiscountAmount;
  }

  const dueNow = bookingType === "security" ? 299 : 99;
  const remainingDueLater = Math.max(0, finalTotal - dueNow);

  const handleApplyCoupon = () => {
    setCouponError("");
    setCouponSuccess("");
    if (!couponInput.trim()) return;

    startTransition(async () => {
      const res = await validateCouponCode(couponInput);
      if (res.ok) {
        setCouponCode(res.code);
        setCouponDiscount(res.discountPercent);
        setCouponSuccess(`Coupon ${res.code} applied successfully! ${res.discountPercent}% discount.`);
      } else {
        setCouponError(res.error);
        setCouponCode("");
        setCouponDiscount(0);
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (bookingsPaused) {
      window.alert("Bookings are temporarily paused.");
      return;
    }
    if (!buyerName.trim() || !phone.trim() || !college.trim() || !year || !branch.trim() || !upiId.trim()) {
      window.alert("Please fill out all required fields.");
      return;
    }
    if (!upiId.includes("@")) {
      window.alert("Please enter a valid UPI ID (e.g. name@okaxis) for refund guarantees.");
      return;
    }
    setShowModal(true);
  };

  const handleConfirmBooking = async () => {
    setIsSubmitting(true);
    const fd = new FormData();
    fd.append("projectId", project.id);
    fd.append("projectSlug", project.slug);
    fd.append("buyerName", buyerName);
    fd.append("phone", phone);
    fd.append("college", college);
    fd.append("year", year);
    fd.append("branch", branch);
    fd.append("deliveryDays", deliveryDays);
    fd.append("bookingType", bookingType);
    fd.append("couponCode", couponCode);
    fd.append("notes", notes);
    fd.append("upiId", upiId);

    try {
      await createBooking(fd);
    } catch (e) {
      console.error(e);
      setIsSubmitting(false);
      window.alert("An error occurred during booking. Please try again.");
    }
  };

  return (
    <>
      {bookingsPaused && (
        <div className="alert alert-warning" style={{ marginBottom: "24px", padding: "16px 20px", display: "flex", flexDirection: "column", gap: "8px" }}>
          <strong style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--warn)" }}>
            ⚠️ Bookings Paused
          </strong>
          <p style={{ margin: 0, fontSize: "14px" }}>
            Slots for this batch are currently full. No new bookings can be submitted. Please check back later or contact support.
          </p>
        </div>
      )}
      <form onSubmit={handleSubmit} className="form-card" style={{ marginTop: 0 }}>
        {/* Buyer Name */}
        <div>
          <label className="input-label" htmlFor="buyerName">Your Name</label>
          <input
            className="input-field"
            id="buyerName"
            type="text"
            required
            maxLength={100}
            placeholder="e.g. Rahul Kumar"
            value={buyerName}
            onChange={(e) => setBuyerName(e.target.value)}
          />
        </div>

        {/* WhatsApp Phone */}
        <div>
          <label className="input-label" htmlFor="phone">WhatsApp number</label>
          <input
            className="input-field"
            id="phone"
            type="tel"
            required
            minLength={10}
            maxLength={20}
            placeholder="+91 98xxxxxxxx"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <p className="input-help">I&apos;ll send the demo link and updates here.</p>
        </div>

        {/* College Name */}
        <div>
          <label className="input-label" htmlFor="college">College name</label>
          <input
            className="input-field"
            id="college"
            type="text"
            required
            minLength={2}
            maxLength={100}
            placeholder="e.g. IIT Delhi"
            value={college}
            onChange={(e) => setCollege(e.target.value)}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div>
            <label className="input-label" htmlFor="year">Current year</label>
            <select
              className="input-field"
              id="year"
              required
              value={year}
              onChange={(e) => setYear(e.target.value)}
              style={{ background: "var(--card)", color: "var(--text)" }}
            >
              <option value="" disabled>Choose…</option>
              <option>2nd year</option>
              <option>3rd year</option>
              <option>4th year</option>
              <option>5th year (integrated)</option>
            </select>
          </div>
          <div>
            <label className="input-label" htmlFor="branch">Branch</label>
            <input
              className="input-field"
              id="branch"
              type="text"
              required
              minLength={2}
              maxLength={60}
              placeholder="e.g. CSE"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
            />
          </div>
        </div>

        {/* Delivery Timeline Dropdown */}
        <div>
          <label className="input-label" htmlFor="deliveryDays">Expected Delivery Date</label>
          <select
            className="input-field"
            id="deliveryDays"
            value={deliveryDays}
            onChange={(e) => setDeliveryDays(e.target.value)}
            style={{ background: "var(--card)", color: "var(--text)" }}
          >
            <option value="6">6 days (No extra charge)</option>
            <option value="4">4 days (+₹100 urgency charge)</option>
            <option value="2">2 days (+₹500 speed delivery charge)</option>
          </select>
        </div>

        {/* Booking Option */}
        <div>
          <label className="input-label" style={{ marginBottom: "12px" }}>Booking Security Mode</label>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <label
              style={{
                display: "flex",
                gap: "12px",
                alignItems: "flex-start",
                padding: "14px 18px",
                border: `1px solid ${bookingType === "standard" ? "var(--accent)" : "var(--line)"}`,
                borderRadius: "10px",
                cursor: "pointer",
                background: bookingType === "standard" ? "rgba(20, 20, 22, 0.2)" : "transparent",
              }}
            >
              <input
                type="radio"
                name="bookingTypeSel"
                checked={bookingType === "standard"}
                onChange={() => setBookingType("standard")}
                style={{ marginTop: "4px" }}
                disabled={bookingsPaused}
              />
              <div>
                <span style={{ fontWeight: 600, display: "block", fontSize: "14px" }}>Standard Booking (Pay ₹99 Now)</span>
                <span style={{ fontSize: "12.5px", color: "var(--text-soft)" }}>
                  Pay a ₹99 minimum booking charge upfront to secure your slot. Remaining amount due after live demo approval.
                </span>
              </div>
            </label>

            <label
              style={{
                display: "flex",
                gap: "12px",
                alignItems: "flex-start",
                padding: "14px 18px",
                border: `1px solid ${bookingType === "security" ? "var(--accent)" : "var(--line)"}`,
                borderRadius: "10px",
                cursor: "pointer",
                background: bookingType === "security" ? "rgba(20, 20, 22, 0.2)" : "transparent",
              }}
            >
              <input
                type="radio"
                name="bookingTypeSel"
                checked={bookingType === "security"}
                onChange={() => setBookingType("security")}
                style={{ marginTop: "4px" }}
                disabled={bookingsPaused}
              />
              <div>
                <span style={{ fontWeight: 600, display: "block", fontSize: "14px", color: "var(--accent)" }}>
                  Discount Security Booking (Pay ₹299 Now) — Save 15%
                </span>
                <span style={{ fontSize: "12.5px", color: "var(--text-soft)" }}>
                  Pay a ₹299 upfront security deposit today to unlock a 15% discount on the total price.
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* UPI ID for Refund */}
        <div>
          <label className="input-label" htmlFor="upiInput">
            UPI ID for Refund <span style={{ color: "var(--bad)" }}>*</span>
          </label>
          <input
            id="upiInput"
            type="text"
            required
            className="input-field"
            placeholder="e.g. rahul@okaxis"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
            disabled={bookingsPaused}
          />
          <p style={{ fontSize: "12.5px", color: "var(--text-soft)", marginTop: "4px" }}>
            🛡️ <strong>Refund Guarantee:</strong> If by any chance we are unable to deliver your project demo or code, your security deposit/booking charge will be fully refunded to this UPI ID.
          </p>
        </div>

        {/* Coupon Code */}
        <div>
          <label className="input-label" htmlFor="couponInput">Coupon Code</label>
          <div style={{ display: "flex", gap: "8px" }}>
            <input
              id="couponInput"
              type="text"
              placeholder="e.g. BTECH15"
              className="input-field"
              style={{ marginTop: 0, textTransform: "uppercase" }}
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              disabled={isPending}
              className="btn-secondary"
              style={{ marginTop: 0, height: "42px", padding: "0 16px" }}
            >
              {isPending ? "Applying..." : "Apply"}
            </button>
          </div>
          {couponError && <div style={{ color: "#EF4444", fontSize: "13px", marginTop: "6px" }}>{couponError}</div>}
          {couponSuccess && <div style={{ color: "#10B981", fontSize: "13px", marginTop: "6px" }}>{couponSuccess}</div>}
        </div>

        {/* Notes */}
        <div>
          <label className="input-label" htmlFor="notes">Anything specific? <span style={{ color: "var(--text-mute)", textTransform: "none", letterSpacing: 0 }}>(optional)</span></label>
          <textarea
            className="input-field"
            id="notes"
            maxLength={2000}
            rows={4}
            placeholder="College guidelines, database choices (MongoDB/PostgreSQL), UI specifications..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {/* Real-time breakdown */}
        <div style={{ background: "var(--card-soft)", border: "1px solid var(--line)", borderRadius: "12px", padding: "20px", marginTop: "12px" }}>
          <h4 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "12px" }}>Price Breakdown</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "13.5px", color: "var(--text-soft)" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Base Project Price</span>
              <span>₹{basePrice.toLocaleString("en-IN")}</span>
            </div>
            {deliveryFee > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Delivery Urgency Fee ({deliveryDays} days)</span>
                <span>+₹{deliveryFee}</span>
              </div>
            )}
            <div style={{ borderTop: "1px solid var(--line)", margin: "4px 0" }}></div>
            <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text)" }}>
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            {securityDiscountAmount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", color: "#10B981" }}>
                <span>Security Booking Discount (15%)</span>
                <span>-₹{securityDiscountAmount.toLocaleString("en-IN")}</span>
              </div>
            )}
            {couponDiscountAmount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", color: "#10B981" }}>
                <span>Coupon Code Discount ({couponDiscount}%)</span>
                <span>-₹{couponDiscountAmount.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div style={{ borderTop: "2px solid var(--line)", margin: "4px 0" }}></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "15px", fontWeight: 700, color: "var(--text)" }}>
              <span>Total Price</span>
              <span>₹{finalTotal.toLocaleString("en-IN")}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13.5px", color: "var(--accent)", marginTop: "6px" }}>
              <span>Amount due now</span>
              <strong>₹{dueNow}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13.5px", color: "var(--text-mute)" }}>
              <span>Remaining due after demo</span>
              <span>₹{remainingDueLater.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>

        <button type="submit" disabled={bookingsPaused} className="btn-primary btn-primary--accent" style={{ marginTop: "16px", width: "100%" }}>
          {bookingsPaused ? "Bookings paused" : "Book this project"}
        </button>
      </form>

      {/* Receipt Modal Popup */}
      {showModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div className="form-card" style={{ width: "100%", maxWidth: "500px", marginTop: 0, background: "var(--background)", border: "1px solid var(--line)" }}>
            <h3 style={{ fontFamily: "var(--display)", fontSize: "1.4rem", fontWeight: 600, marginBottom: "16px" }}>Confirm Booking</h3>
            <p style={{ color: "var(--text-soft)", fontSize: "13.5px", lineHeight: "1.55", marginBottom: "20px" }}>
              Please review the project receipt details below before finalizing your booking request.
            </p>

            {/* Receipt layout */}
            <div style={{ border: "1px dashed var(--line)", borderRadius: "8px", padding: "16px", background: "var(--card-soft)", marginBottom: "20px" }}>
              <div style={{ textAlign: "center", borderBottom: "1px dashed var(--line)", paddingBottom: "12px", marginBottom: "12px" }}>
                <span style={{ fontSize: "11px", color: "var(--text-mute)", textTransform: "uppercase" }}>Booking Receipt</span>
                <h4 style={{ fontSize: "16px", fontWeight: 600, marginTop: "4px" }}>{project.name}</h4>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "13px" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-soft)" }}>Student Name</span>
                  <span style={{ fontWeight: 600 }}>{buyerName}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-soft)" }}>Delivery Timeline</span>
                  <span>{deliveryDays} Days</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-soft)" }}>Booking Type</span>
                  <span>{bookingType === "security" ? "Security (15% Disc.)" : "Standard"}</span>
                </div>
                {couponCode && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "var(--text-soft)" }}>Coupon Applied</span>
                    <span>{couponCode}</span>
                  </div>
                )}
                <div style={{ borderBottom: "1px dashed var(--line)", margin: "8px 0" }}></div>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 750, fontSize: "14.5px" }}>
                  <span>Total Amount</span>
                  <span>₹{finalTotal.toLocaleString("en-IN")}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", color: "var(--accent)" }}>
                  <span>Amount Due Now</span>
                  <strong>₹{dueNow}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-mute)" }}>
                  <span>Remaining Due Later</span>
                  <span>₹{remainingDueLater.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>

            <div style={{ background: "rgba(239, 68, 68, 0.04)", border: "1px solid rgba(239, 68, 68, 0.15)", borderRadius: "8px", padding: "12px", fontSize: "12px", color: "var(--text-soft)", lineHeight: "1.5", marginBottom: "20px" }}>
              ⚠️ <strong>Cancellation Terms:</strong> The upfront ₹{dueNow} booking charge is non-refundable if you cancel. It is fully refunded to your UPI ID <strong>{upiId}</strong> only if we fail to deliver the project.
            </div>

            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                disabled={isSubmitting}
                className="btn-secondary"
                style={{ marginTop: 0 }}
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleConfirmBooking}
                disabled={isSubmitting}
                className="btn-primary btn-primary--accent"
                style={{ marginTop: 0 }}
              >
                {isSubmitting ? "Processing..." : `Confirm & Pay ₹${dueNow}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
