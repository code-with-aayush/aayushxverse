"use client";

import { useState, useTransition } from "react";
import { AdminBookingRow } from "./AdminBookingRow";
import { toggleReviewApproval, deleteReview, deleteInquiry, createCoupon, deleteCoupon, toggleCouponActive } from "./actions";

type BookingRow = {
  booking: {
    id: string;
    status: string;
    demoUrl: string | null;
    totalAmount: number | null;
    notes: string | null;
    createdAt: Date;
    bookingType: string;
    securityPaid: boolean;
  };
  project: {
    name: string;
    slug: string;
  };
  user: {
    name: string | null;
    email: string | null;
    phone: string | null;
    college: string | null;
  };
};

type InquiryRow = {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: Date;
};

type ReviewRow = {
  id: string;
  name: string;
  role: string;
  stars: number;
  content: string;
  approved: boolean;
  createdAt: Date;
};

type CouponRow = {
  id: string;
  code: string;
  discountPercent: number;
  minProjects: number;
  active: boolean;
  createdAt: Date;
};

type Props = {
  bookings: BookingRow[];
  inquiries: InquiryRow[];
  reviews: ReviewRow[];
  coupons: CouponRow[];
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Booked",
  building: "Building",
  demo_ready: "Demo ready",
  awaiting_payment: "Awaiting payment",
  paid: "Paid",
  delivered: "Delivered",
  cancelled: "Cancelled",
  awaiting_security_payment: "Pending Security Deposit",
};

export function AdminDashboard({ bookings: initialBookings, inquiries: initialInquiries, reviews: initialReviews, coupons: initialCoupons }: Props) {
  const [activeTab, setActiveTab] = useState<"bookings" | "inquiries" | "reviews" | "analytics" | "coupons">("bookings");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [, startTransition] = useTransition();

  const [couponError, setCouponError] = useState("");

  // Action Handlers
  const handleToggleReview = (id: string) => {
    startTransition(async () => {
      await toggleReviewApproval(id);
    });
  };

  const handleDeleteReview = (id: string) => {
    if (confirm("Are you sure you want to delete this review?")) {
      startTransition(async () => {
        await deleteReview(id);
      });
    }
  };

  const handleDeleteInquiry = (id: string) => {
    if (confirm("Are you sure you want to delete this inquiry?")) {
      startTransition(async () => {
        await deleteInquiry(id);
      });
    }
  };

  const handleToggleCoupon = (id: string) => {
    startTransition(async () => {
      await toggleCouponActive(id);
    });
  };

  const handleDeleteCoupon = (id: string) => {
    if (confirm("Are you sure you want to delete this coupon?")) {
      startTransition(async () => {
        await deleteCoupon(id);
      });
    }
  };

  const handleCreateCouponSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCouponError("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    const res = await createCoupon(fd);
    if (!res.ok) {
      setCouponError(res.error);
    } else {
      form.reset();
    }
  };

  // Analytics Computations
  const totalRevenue = initialBookings
    .filter((r) => r.booking.status === "paid" || r.booking.status === "delivered")
    .reduce((s, r) => s + (r.booking.totalAmount ?? 0), 0);
  const pendingCount = initialBookings.filter((r) => r.booking.status === "pending" || r.booking.status === "building").length;
  const awaitingPaymentCount = initialBookings.filter((r) => r.booking.status === "demo_ready" || r.booking.status === "awaiting_payment").length;
  const conversionRate = initialBookings.length > 0 
    ? Math.round((initialBookings.filter(b => b.booking.status === "paid" || b.booking.status === "delivered").length / initialBookings.length) * 100)
    : 0;

  // Project breakdown count
  const projectStats: Record<string, number> = {};
  initialBookings.forEach((b) => {
    projectStats[b.project.name] = (projectStats[b.project.name] || 0) + 1;
  });

  // Filter Bookings
  const filteredBookings = initialBookings.filter((r) => {
    const matchesSearch = 
      (r.user.name?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (r.user.email?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (r.project.name.toLowerCase().includes(search.toLowerCase()) ?? false);
    
    const matchesStatus = statusFilter === "all" || r.booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      {/* ── Tabs navigation ── */}
      <div className="admin-tabs" style={{ display: "flex", gap: "8px", borderBottom: "1px solid var(--line)", paddingBottom: "16px", marginBottom: "32px", overflowX: "auto" }}>
        <button className={`admin-tab ${activeTab === "bookings" ? "active" : ""}`} onClick={() => setActiveTab("bookings")}>
          Bookings ({initialBookings.length})
        </button>
        <button className={`admin-tab ${activeTab === "inquiries" ? "active" : ""}`} onClick={() => setActiveTab("inquiries")}>
          Inquiries ({initialInquiries.length})
        </button>
        <button className={`admin-tab ${activeTab === "reviews" ? "active" : ""}`} onClick={() => setActiveTab("reviews")}>
          Reviews ({initialReviews.length})
        </button>
        <button className={`admin-tab ${activeTab === "coupons" ? "active" : ""}`} onClick={() => setActiveTab("coupons")}>
          Coupons ({initialCoupons.length})
        </button>
        <button className={`admin-tab ${activeTab === "analytics" ? "active" : ""}`} onClick={() => setActiveTab("analytics")}>
          Analytics
        </button>
      </div>

      {/* ── tab: Bookings ── */}
      {activeTab === "bookings" && (
        <div>
          <div style={{ display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap" }}>
            <input
              type="text"
              placeholder="Search by student name, email, or project..."
              className="input-field"
              style={{ flex: 1, minWidth: "260px", marginTop: 0 }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="input-field"
              style={{ width: "200px", marginTop: 0 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="pending">Booked</option>
              <option value="building">Building</option>
              <option value="demo_ready">Demo ready</option>
              <option value="awaiting_payment">Awaiting payment</option>
              <option value="paid">Paid</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="form-card" style={{ marginTop: 0, textAlign: "center", padding: "40px" }}>
              <p style={{ color: "var(--text-soft)" }}>No bookings match your filters.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {filteredBookings.map(({ booking, project, user }) => (
                <AdminBookingRow
                  key={booking.id}
                  bookingId={booking.id}
                  projectName={project.name}
                  projectSlug={project.slug}
                  userName={user.name ?? user.email ?? ""}
                  userEmail={user.email ?? ""}
                  userPhone={user.phone}
                  college={user.college}
                  status={booking.status}
                  statusLabel={STATUS_LABELS[booking.status] ?? booking.status}
                  demoUrl={booking.demoUrl}
                  totalAmount={booking.totalAmount}
                  notes={booking.notes}
                  createdAt={booking.createdAt}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── tab: Inquiries ── */}
      {activeTab === "inquiries" && (
        <div>
          {initialInquiries.length === 0 ? (
            <div className="form-card" style={{ marginTop: 0, textAlign: "center", padding: "40px" }}>
              <p style={{ color: "var(--text-soft)" }}>No contact inquiries received yet.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "16px" }}>
              {initialInquiries.map((inq) => (
                <div key={inq.id} style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "20px 24px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px", marginBottom: "12px" }}>
                    <div>
                      <h4 style={{ fontSize: "16px", fontWeight: 600 }}>{inq.name}</h4>
                      <a href={`mailto:${inq.email}`} style={{ color: "var(--accent)", fontSize: "13px" }}>{inq.email}</a>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <span style={{ fontSize: "12px", color: "var(--text-mute)" }}>{new Date(inq.createdAt).toLocaleString("en-IN")}</span>
                      <button className="btn-secondary" style={{ marginTop: 0, padding: "4px 8px", fontSize: "11px", color: "#EF4444", borderColor: "rgba(239, 68, 68, 0.2)" }} onClick={() => handleDeleteInquiry(inq.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                  <p style={{ whiteSpace: "pre-wrap", fontSize: "14px", color: "var(--text-soft)", background: "var(--surface)", padding: "12px 16px", borderRadius: "8px", border: "1px solid var(--line)" }}>
                    {inq.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── tab: Reviews ── */}
      {activeTab === "reviews" && (
        <div>
          {initialReviews.length === 0 ? (
            <div className="form-card" style={{ marginTop: 0, textAlign: "center", padding: "40px" }}>
              <p style={{ color: "var(--text-soft)" }}>No reviews added yet.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "16px" }}>
              {initialReviews.map((rev) => (
                <div key={rev.id} style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "20px 24px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px", marginBottom: "12px" }}>
                    <div>
                      <h4 style={{ fontSize: "16px", fontWeight: 600 }}>{rev.name}</h4>
                      <div style={{ fontSize: "12px", color: "var(--text-soft)", marginTop: "2px" }}>{rev.role}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <span className={`status-pill ${rev.approved ? "status-paid" : "status-pending"}`}>
                        {rev.approved ? "Approved" : "Pending"}
                      </span>
                      <button className="btn-secondary" style={{ marginTop: 0, padding: "6px 12px", fontSize: "12px" }} onClick={() => handleToggleReview(rev.id)}>
                        {rev.approved ? "Reject" : "Approve"}
                      </button>
                      <button className="btn-secondary" style={{ marginTop: 0, padding: "6px 12px", fontSize: "12px", color: "#EF4444", borderColor: "rgba(239, 68, 68, 0.2)" }} onClick={() => handleDeleteReview(rev.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                  <div style={{ color: "#FBBF24", fontSize: "15px", marginBottom: "8px" }}>
                    {"★".repeat(rev.stars)}
                  </div>
                  <p style={{ fontSize: "14px", color: "var(--text-soft)" }}>&ldquo;{rev.content}&rdquo;</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── tab: Coupons ── */}
      {activeTab === "coupons" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "32px", alignItems: "start" }}>
            {/* Create Coupon Form */}
            <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "24px" }}>
              <h3 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "16px" }}>Add Coupon Code</h3>
              {couponError && <div className="alert alert-error" style={{ marginBottom: "16px", padding: "8px 12px", fontSize: "13px" }}>{couponError}</div>}
              
              <form onSubmit={handleCreateCouponSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div>
                  <label className="input-label" htmlFor="cp-code" style={{ fontSize: "12px" }}>Coupon Code</label>
                  <input id="cp-code" name="code" type="text" placeholder="e.g. BTECH15" required className="input-field" style={{ textTransform: "uppercase" }} />
                </div>
                <div>
                  <label className="input-label" htmlFor="cp-pct" style={{ fontSize: "12px" }}>Discount Percentage (%)</label>
                  <input id="cp-pct" name="discountPercent" type="number" min="1" max="100" placeholder="e.g. 15" required className="input-field" />
                </div>
                <div>
                  <label className="input-label" htmlFor="cp-min" style={{ fontSize: "12px" }}>Min Projects Requirement</label>
                  <input id="cp-min" name="minProjects" type="number" min="1" defaultValue="2" required className="input-field" />
                </div>
                <button type="submit" className="btn-primary btn-primary--accent" style={{ marginTop: "8px", width: "100%" }}>
                  Create Coupon
                </button>
              </form>
            </div>

            {/* Coupons List */}
            <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "24px" }}>
              <h3 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "16px" }}>Existing Coupons</h3>
              {initialCoupons.length === 0 ? (
                <p style={{ color: "var(--text-soft)", fontSize: "14px" }}>No coupons created yet.</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid var(--line)", color: "var(--text-mute)", textAlign: "left" }}>
                        <th style={{ padding: "10px 8px" }}>Code</th>
                        <th style={{ padding: "10px 8px" }}>Discount</th>
                        <th style={{ padding: "10px 8px" }}>Min Projects</th>
                        <th style={{ padding: "10px 8px" }}>Status</th>
                        <th style={{ padding: "10px 8px", textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {initialCoupons.map((cp) => (
                        <tr key={cp.id} style={{ borderBottom: "1px solid var(--line)" }}>
                          <td style={{ padding: "12px 8px", fontWeight: 600 }}>{cp.code}</td>
                          <td style={{ padding: "12px 8px" }}>{cp.discountPercent}%</td>
                          <td style={{ padding: "12px 8px" }}>{cp.minProjects}</td>
                          <td style={{ padding: "12px 8px" }}>
                            <span className={`status-pill ${cp.active ? "status-paid" : "status-cancelled"}`} style={{ fontSize: "11px", padding: "2px 8px" }}>
                              {cp.active ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td style={{ padding: "12px 8px", textAlign: "right", display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                            <button
                              onClick={() => handleToggleCoupon(cp.id)}
                              className="btn-secondary"
                              style={{ marginTop: 0, padding: "4px 8px", fontSize: "11.5px" }}
                            >
                              {cp.active ? "Deactivate" : "Activate"}
                            </button>
                            <button
                              onClick={() => handleDeleteCoupon(cp.id)}
                              className="btn-secondary"
                              style={{ marginTop: 0, padding: "4px 8px", fontSize: "11.5px", color: "#EF4444", borderColor: "rgba(239, 68, 68, 0.2)" }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── tab: Analytics ── */}
      {activeTab === "analytics" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "32px" }}>
            <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "24px" }}>
              <div style={{ fontFamily: "var(--mono)", fontSize: "11px", color: "var(--text-mute)", textTransform: "uppercase", letterSpacing: "0.1rem" }}>Total Revenue</div>
              <div style={{ fontFamily: "var(--display)", fontSize: "1.8rem", fontWeight: 600, marginTop: "8px" }}>₹{(totalRevenue / 100).toLocaleString("en-IN")}</div>
            </div>
            <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "24px" }}>
              <div style={{ fontFamily: "var(--mono)", fontSize: "11px", color: "var(--text-mute)", textTransform: "uppercase", letterSpacing: "0.1rem" }}>Active Builds</div>
              <div style={{ fontFamily: "var(--display)", fontSize: "1.8rem", fontWeight: 600, marginTop: "8px" }}>{pendingCount}</div>
            </div>
            <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "24px" }}>
              <div style={{ fontFamily: "var(--mono)", fontSize: "11px", color: "var(--text-mute)", textTransform: "uppercase", letterSpacing: "0.1rem" }}>Awaiting Payment</div>
              <div style={{ fontFamily: "var(--display)", fontSize: "1.8rem", fontWeight: 600, marginTop: "8px" }}>{awaitingPaymentCount}</div>
            </div>
            <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "24px" }}>
              <div style={{ fontFamily: "var(--mono)", fontSize: "11px", color: "var(--text-mute)", textTransform: "uppercase", letterSpacing: "0.1rem" }}>Conversion Rate</div>
              <div style={{ fontFamily: "var(--display)", fontSize: "1.8rem", fontWeight: 600, marginTop: "8px" }}>{conversionRate}%</div>
            </div>
          </div>

          <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "24px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "20px" }}>Popular Projects (By Bookings count)</h3>
            {Object.keys(projectStats).length === 0 ? (
              <p style={{ color: "var(--text-soft)" }}>No project statistics available yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {Object.entries(projectStats)
                  .sort((a, b) => b[1] - a[1])
                  .map(([name, count]) => {
                    const percentage = Math.round((count / initialBookings.length) * 100);
                    return (
                      <div key={name}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13.5px", marginBottom: "4px" }}>
                          <span>{name}</span>
                          <strong>{count} bookings ({percentage}%)</strong>
                        </div>
                        <div style={{ width: "100%", height: "8px", background: "var(--surface)", borderRadius: "10px", overflow: "hidden" }}>
                          <div style={{ width: `${percentage}%`, height: "100%", background: "var(--accent)" }}></div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
