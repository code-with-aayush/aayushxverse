"use client";

import { useState, useTransition } from "react";
import { AdminBookingRow } from "./AdminBookingRow";
import { AdminContentManager } from "./AdminContentManager";
import Image from "next/image";
import {
  toggleReviewApproval, deleteReview, deleteInquiry,
  acceptInquiry, declineInquiry,
  createCoupon, deleteCoupon, toggleCouponActive,
  createProject, updateProject, deleteProject,
  updateProjectStatus, updateProjectType,
  deleteProjectMedia,
  toggleBookingsPaused,
} from "./actions";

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
  project: { name: string; slug: string };
  user: { name: string | null; email: string | null; phone: string | null; college: string | null };
};

type DeliveryItem = { id: string; type: "link" | "note" | "file"; label: string; value: string; originalFilename: string | null; sizeBytes: number | null; };

type InquiryRow = { id: string; name: string; email: string; message: string; status: string; createdAt: Date };

type ReviewRow = { id: string; name: string; role: string; stars: number; content: string; approved: boolean; createdAt: Date };

type CouponRow = {
  id: string; code: string; discountPercent: number; minProjects: number;
  active: boolean; maxUsages: number | null; usageCount: number;
  expiresAt: Date | null; createdAt: Date;
};

type ProjectRow = {
  id: string; slug: string; name: string; tagline: string;
  category: string; price: string; priceAmountPaise: number;
  problem: string; features: string[]; tech: string[];
  interviewNote: string; status: string; projectType: string;
  maxSlots: number | null; createdAt: Date;
  mediaKey?: string | null; mediaUrl?: string | null; mediaProvider?: string | null;
};

type ContentRow = {
  id: string; slug: string; title: string; description?: string; excerpt?: string; category: string;
  contentMarkdown: string; isPublished: boolean; tags?: string[]; videoUrl?: string | null;
  readTime?: string; downloadUrl?: string | null; coverImageUrl?: string | null; seoTitle?: string | null; seoDescription?: string | null;
};

type Props = {
  bookings: BookingRow[];
  deliveryItemsByBooking: Partial<Record<string, DeliveryItem[]>>;
  inquiries: InquiryRow[];
  reviews: ReviewRow[];
  coupons: CouponRow[];
  projects: ProjectRow[];
  resources: ContentRow[];
  notes: ContentRow[];
  posts: ContentRow[];
  bookingsPaused: boolean;
};

const STATUS_LABELS: Record<string, string> = {
  confirmation_pending: "Awaiting Confirmation",
  pending: "Booked",
  building: "Building",
  demo_ready: "Demo ready",
  awaiting_payment: "Awaiting payment",
  paid: "Paid",
  delivered: "Delivered",
  cancelled: "Cancelled",
  awaiting_security_payment: "Pending Security Deposit",
};

export function AdminDashboard({ bookings: initialBookings, deliveryItemsByBooking, inquiries: initialInquiries, reviews: initialReviews, coupons: initialCoupons, projects: initialProjects, resources, notes, posts, bookingsPaused }: Props) {
  const [activeTab, setActiveTab] = useState<"bookings" | "projects" | "resources" | "notes" | "posts" | "inquiries" | "reviews" | "analytics" | "coupons" | "settings">("bookings");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [, startTransition] = useTransition();
  const [isBookingsPaused, setIsBookingsPaused] = useState(bookingsPaused);

  const handleToggleBookingsPaused = () => {
    const nextVal = !isBookingsPaused;
    setIsBookingsPaused(nextVal);
    startTransition(async () => {
      await toggleBookingsPaused(nextVal);
    });
  };

  const [couponError, setCouponError] = useState("");
  const [projectError, setProjectError] = useState("");
  const [projectSuccess, setProjectSuccess] = useState("");
  const [editingProject, setEditingProject] = useState<ProjectRow | null>(null);
  const [mediaFile, setMediaFile] = useState<{ mediaKey: string; mediaUrl: string } | null>(null);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [mediaUploadError, setMediaUploadError] = useState("");

  const handleStartEditProject = (proj: ProjectRow) => {
    setEditingProject(proj);
    setMediaFile(proj.mediaKey ? { mediaKey: proj.mediaKey, mediaUrl: proj.mediaUrl || "" } : null);
    setMediaUploadError("");
    setProjectError("");
    setProjectSuccess("");
  };

  const handleCancelProjectEdit = () => {
    setEditingProject(null);
    setMediaFile(null);
    setMediaUploadError("");
    setProjectError("");
    setProjectSuccess("");
  };

  const handleMediaUpload = async (file: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setMediaUploadError("Image exceeds 5 MB maximum limit.");
      return;
    }
    const ext = "." + (file.name.split(".").pop()?.toLowerCase() || "");
    const allowed = [".png", ".jpg", ".jpeg", ".webp", ".gif"];
    if (!allowed.includes(ext)) {
      setMediaUploadError("Unsupported format. Allowed: PNG, JPEG, WebP, GIF.");
      return;
    }
    setIsUploadingMedia(true);
    setMediaUploadError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/projects/media", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMediaUploadError(data.error || "Failed to upload image.");
      } else {
        setMediaFile({ mediaKey: data.mediaKey, mediaUrl: data.mediaUrl });
      }
    } catch {
      setMediaUploadError("Network error during media upload.");
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const handleRemoveMedia = () => {
    if (editingProject?.id && mediaFile?.mediaKey && editingProject.mediaKey === mediaFile.mediaKey) {
      if (confirm("Remove attached image from this project?")) {
        startTransition(async () => {
          await deleteProjectMedia(editingProject.id);
          setMediaFile(null);
        });
      }
    } else {
      setMediaFile(null);
    }
    setMediaUploadError("");
  };

  // Action Handlers
  const handleToggleReview = (id: string) => {
    startTransition(async () => { await toggleReviewApproval(id); });
  };
  const handleDeleteReview = (id: string) => {
    if (confirm("Delete this review?")) startTransition(async () => { await deleteReview(id); });
  };
  const handleDeleteInquiry = (id: string) => {
    if (confirm("Delete this inquiry?")) startTransition(async () => { await deleteInquiry(id); });
  };
  const handleAcceptInquiry = (id: string) => {
    if (confirm("Accept this inquiry? This will notify the customer via email.")) startTransition(async () => { await acceptInquiry(id); });
  };
  const handleDeclineInquiry = (id: string) => {
    if (confirm("Decline this inquiry? This will notify the customer via email.")) startTransition(async () => { await declineInquiry(id); });
  };
  const handleToggleCoupon = (id: string) => {
    startTransition(async () => { await toggleCouponActive(id); });
  };
  const handleDeleteCoupon = (id: string) => {
    if (confirm("Delete this coupon?")) startTransition(async () => { await deleteCoupon(id); });
  };
  const handleCreateCouponSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCouponError("");
    const fd = new FormData(e.currentTarget);
    const res = await createCoupon(fd);
    if (!res.ok) setCouponError(res.error);
    else (e.target as HTMLFormElement).reset();
  };

  // Project handlers
  const handleProjectSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setProjectError("");
    setProjectSuccess("");
    const fd = new FormData(e.currentTarget);
    const res = editingProject
      ? await updateProject(fd)
      : await createProject(fd);
    if (!res.ok) setProjectError(res.error);
    else {
      setProjectSuccess(editingProject ? "Project updated!" : "Project created!");
      setEditingProject(null);
      setMediaFile(null);
      setMediaUploadError("");
      (e.target as HTMLFormElement).reset();
    }
  };
  const handleDeleteProject = (id: string, name: string) => {
    if (confirm(`Archive project "${name}"? It will be hidden from the catalog.`)) {
      startTransition(async () => { await deleteProject(id); });
    }
  };
  const handleToggleProjectStatus = (id: string, currentStatus: string) => {
    const next = currentStatus === "active" ? "paused" : "active";
    startTransition(async () => { await updateProjectStatus(id, next); });
  };
  const handleToggleProjectType = (id: string, currentType: string) => {
    const next = currentType === "mini" ? "major" : "mini";
    startTransition(async () => { await updateProjectType(id, next as "mini" | "major"); });
  };

  // Analytics
  const totalRevenue = initialBookings
    .filter((r) => r.booking.status === "paid" || r.booking.status === "delivered")
    .reduce((s, r) => s + (r.booking.totalAmount ?? 0), 0);
  const pendingConfirmation = initialBookings.filter((r) => r.booking.status === "confirmation_pending").length;
  const pendingCount = initialBookings.filter((r) => r.booking.status === "pending" || r.booking.status === "building").length;
  const awaitingPaymentCount = initialBookings.filter((r) => r.booking.status === "demo_ready" || r.booking.status === "awaiting_payment").length;
  const conversionRate = initialBookings.length > 0
    ? Math.round((initialBookings.filter((b) => b.booking.status === "paid" || b.booking.status === "delivered").length / initialBookings.length) * 100)
    : 0;
  const projectStats: Record<string, number> = {};
  initialBookings.forEach((b) => { projectStats[b.project.name] = (projectStats[b.project.name] || 0) + 1; });

  const filteredBookings = initialBookings.filter((r) => {
    const matchesSearch =
      (r.user.name?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (r.user.email?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (r.project.name.toLowerCase().includes(search.toLowerCase()) ?? false);
    const matchesStatus = statusFilter === "all" || r.booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const inputStyle = { padding: "8px 12px", borderRadius: "8px", border: "1px solid var(--line)", background: "var(--surface)", color: "var(--text)", fontSize: "13.5px", width: "100%" };
  const labelStyle = { fontSize: "12px", color: "var(--text-soft)", fontWeight: 600, display: "block", marginBottom: "4px" };

  return (
    <div>
      {/* ── Tabs ── */}
      <div className="admin-tabs" style={{ display: "flex", gap: "8px", borderBottom: "1px solid var(--line)", paddingBottom: "16px", marginBottom: "32px", overflowX: "auto" }}>
        {([
          ["bookings", `Bookings (${initialBookings.length})`, pendingConfirmation > 0 ? `🔔 ${pendingConfirmation} pending` : ""],
          ["projects", `Projects (${initialProjects.filter(p => p.status !== "archived").length})`],
          ["resources", `Resources (${resources.length})`],
          ["notes", `Notes (${notes.length})`],
          ["posts", `Blog (${posts.length})`],
          ["inquiries", `Inquiries (${initialInquiries.length})`],
          ["reviews", `Reviews (${initialReviews.length})`],
          ["coupons", `Coupons (${initialCoupons.length})`],
          ["analytics", "Analytics"],
          ["settings", "Settings"],
        ] as [string, string, string?][]).map(([key, label, badge]) => (
          <button key={key} className={`admin-tab ${activeTab === key ? "active" : ""}`} onClick={() => setActiveTab(key as typeof activeTab)}>
            {label}{badge ? <span style={{ marginLeft: "6px", background: "#EF4444", color: "#fff", borderRadius: "10px", padding: "2px 7px", fontSize: "11px" }}>{badge}</span> : null}
          </button>
        ))}
      </div>

      {/* ── tab: Bookings ── */}
      {activeTab === "bookings" && (
        <div>
          {pendingConfirmation > 0 && (
            <div className="alert alert-info" style={{ marginBottom: "20px" }}>
              <strong>🔔 {pendingConfirmation} booking{pendingConfirmation > 1 ? "s" : ""} awaiting your confirmation.</strong> Confirm or reject them below.
            </div>
          )}
          <div style={{ display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap" }}>
            <input type="text" placeholder="Search by student name, email, or project..." className="input-field" style={{ flex: 1, minWidth: "260px", marginTop: 0 }} value={search} onChange={(e) => setSearch(e.target.value)} />
            <select className="input-field" style={{ width: "220px", marginTop: 0 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="confirmation_pending">Awaiting Confirmation</option>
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
                  deliveryItems={deliveryItemsByBooking[booking.id] ?? []}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── tab: Projects ── */}
      {activeTab === "projects" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "24px", alignItems: "start" }}>
            {/* Add / Edit Form */}
            <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "24px" }}>
              <h3 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "16px" }}>
                {editingProject ? `Editing: ${editingProject.name}` : "Add New Project"}
              </h3>
              {projectError && <div className="alert alert-error" style={{ marginBottom: "12px", padding: "8px 12px", fontSize: "13px" }}>{projectError}</div>}
              {projectSuccess && <div className="alert alert-success" style={{ marginBottom: "12px", padding: "8px 12px", fontSize: "13px" }}>{projectSuccess}</div>}
              <form onSubmit={handleProjectSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {editingProject && <input type="hidden" name="projectId" value={editingProject.id} />}
                <div>
                  <label style={labelStyle} htmlFor="proj-name">Project Name *</label>
                  <input id="proj-name" name="name" type="text" required placeholder="e.g. MandiBhav Live" style={inputStyle} defaultValue={editingProject?.name ?? ""} />
                </div>
                <div>
                  <label style={labelStyle} htmlFor="proj-slug">Slug * (lowercase-dashes)</label>
                  <input id="proj-slug" name="slug" type="text" required placeholder="e.g. mandibhav-live" style={inputStyle} defaultValue={editingProject?.slug ?? ""} />
                </div>
                <div>
                  <label style={labelStyle} htmlFor="proj-tagline">Tagline *</label>
                  <input id="proj-tagline" name="tagline" type="text" required placeholder="One-liner summary" style={inputStyle} defaultValue={editingProject?.tagline ?? ""} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  <div>
                    <label style={labelStyle} htmlFor="proj-category">Category *</label>
                    <select id="proj-category" name="category" required style={inputStyle} defaultValue={editingProject?.category ?? "agri"}>
                      <option value="agri">Agri</option>
                      <option value="realestate">Real Estate</option>
                      <option value="health">Health</option>
                      <option value="finance">Finance</option>
                      <option value="legal">Legal</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle} htmlFor="proj-type">Type *</label>
                    <select id="proj-type" name="projectType" required style={inputStyle} defaultValue={editingProject?.projectType ?? "mini"}>
                      <option value="mini">Mini</option>
                      <option value="major">Major</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  <div>
                    <label style={labelStyle} htmlFor="proj-price">Price Label *</label>
                    <input id="proj-price" name="price" type="text" required placeholder="e.g. Starts ₹999" style={inputStyle} defaultValue={editingProject?.price ?? ""} />
                  </div>
                  <div>
                    <label style={labelStyle} htmlFor="proj-paise">Base Price (paise) *</label>
                    <input id="proj-paise" name="priceAmountPaise" type="number" required placeholder="99900" style={inputStyle} defaultValue={editingProject?.priceAmountPaise ?? ""} />
                  </div>
                </div>
                <div>
                  <label style={labelStyle} htmlFor="proj-problem">Problem Statement *</label>
                  <textarea id="proj-problem" name="problem" required rows={3} placeholder="What real-world problem does this solve?" style={{ ...inputStyle, resize: "vertical" }} defaultValue={editingProject?.problem ?? ""} />
                </div>
                <div>
                  <label style={labelStyle} htmlFor="proj-features">Features * (comma-separated)</label>
                  <textarea id="proj-features" name="features" required rows={3} placeholder="Real-time price updates, State-wise data, Chart visualisations" style={{ ...inputStyle, resize: "vertical" }} defaultValue={editingProject?.features.join(", ") ?? ""} />
                </div>
                <div>
                  <label style={labelStyle} htmlFor="proj-tech">Tech Stack * (comma-separated)</label>
                  <input id="proj-tech" name="tech" type="text" required placeholder="Next.js, Drizzle ORM, PostgreSQL" style={inputStyle} defaultValue={editingProject?.tech.join(", ") ?? ""} />
                </div>
                <div>
                  <label style={labelStyle} htmlFor="proj-note">Interview Note *</label>
                  <textarea id="proj-note" name="interviewNote" required rows={2} placeholder="What to emphasise in the viva..." style={{ ...inputStyle, resize: "vertical" }} defaultValue={editingProject?.interviewNote ?? ""} />
                </div>
                <div>
                  <label style={labelStyle} htmlFor="proj-slots">Max Slots (leave blank = unlimited)</label>
                  <input id="proj-slots" name="maxSlots" type="number" min="1" placeholder="e.g. 10" style={inputStyle} defaultValue={editingProject?.maxSlots ?? ""} />
                </div>

                <input type="hidden" name="mediaKey" value={mediaFile?.mediaKey ?? ""} />
                <input type="hidden" name="mediaUrl" value={mediaFile?.mediaUrl ?? ""} />

                <div>
                  <label style={labelStyle}>Project Media (PNG, JPG, WebP, GIF &bull; Max 5 MB)</label>
                  {mediaFile?.mediaUrl ? (
                    <div style={{ borderRadius: "8px", border: "1px solid var(--line)", background: "var(--surface)", padding: "12px" }}>
                      <div style={{ position: "relative", width: "100%", height: "180px", borderRadius: "6px", overflow: "hidden", background: "#09090b" }}>
                        <Image
                          src={mediaFile.mediaUrl}
                          alt="Project media preview"
                          fill
                          sizes="400px"
                          style={{ objectFit: "contain" }}
                          unoptimized={mediaFile.mediaUrl.toLowerCase().includes(".gif")}
                        />
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "8px", gap: "8px" }}>
                        <span style={{ fontSize: "11px", color: "var(--text-mute)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {mediaFile.mediaKey}
                        </span>
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ marginTop: 0, padding: "3px 8px", fontSize: "11px", color: "#EF4444", borderColor: "rgba(239,68,68,0.2)" }}
                          onClick={handleRemoveMedia}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const f = e.dataTransfer.files[0];
                        if (f) void handleMediaUpload(f);
                      }}
                      style={{
                        border: "2px dashed var(--line)",
                        borderRadius: "8px",
                        padding: "20px 16px",
                        textAlign: "center",
                        background: "var(--surface)",
                        cursor: isUploadingMedia ? "wait" : "pointer",
                      }}
                      onClick={() => {
                        if (!isUploadingMedia) {
                          document.getElementById("project-media-input")?.click();
                        }
                      }}
                    >
                      <input
                        id="project-media-input"
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        style={{ display: "none" }}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleMediaUpload(f);
                        }}
                      />
                      {isUploadingMedia ? (
                        <div style={{ fontSize: "13px", color: "var(--accent)" }}>Uploading media...</div>
                      ) : (
                        <div>
                          <div style={{ fontSize: "13px", fontWeight: 500, color: "var(--text)" }}>
                            Drop image or animated GIF here, or <span style={{ color: "var(--accent)" }}>browse</span>
                          </div>
                          <div style={{ fontSize: "11.5px", color: "var(--text-mute)", marginTop: "4px" }}>
                            PNG, JPG, WebP or animated GIF up to 5 MB
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {mediaUploadError && (
                    <div style={{ color: "#EF4444", fontSize: "12px", marginTop: "6px" }}>{mediaUploadError}</div>
                  )}
                </div>

                <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                  <button type="submit" className="btn-primary btn-primary--accent" style={{ marginTop: 0, flex: 1 }}>
                    {editingProject ? "Save Changes" : "Create Project"}
                  </button>
                  {editingProject && (
                    <button type="button" className="btn-secondary" style={{ marginTop: 0 }} onClick={handleCancelProjectEdit}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Projects List */}
            <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "24px" }}>
              <h3 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "16px" }}>All Projects</h3>
              {initialProjects.length === 0 ? (
                <p style={{ color: "var(--text-soft)", fontSize: "14px" }}>No projects yet.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {initialProjects.map((proj) => (
                    <div key={proj.id} style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "10px", padding: "14px 16px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span style={{ fontWeight: 600, fontSize: "14px" }}>{proj.name}</span>
                            {proj.mediaUrl && (
                              <span style={{ fontSize: "10px", padding: "1px 6px", borderRadius: "10px", background: "rgba(16,185,129,0.15)", color: "#10B981", fontWeight: 600 }}>
                                Media
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: "12px", color: "var(--text-mute)", marginTop: "2px" }}>{proj.slug} · {proj.category}</div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap", justifyContent: "flex-end" }}>
                          <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "20px", background: proj.status === "active" ? "rgba(4,120,87,0.15)" : proj.status === "paused" ? "rgba(234,179,8,0.15)" : "rgba(113,113,122,0.2)", color: proj.status === "active" ? "#047857" : proj.status === "paused" ? "#CA8A04" : "#71717A", fontWeight: 600 }}>
                            {proj.status}
                          </span>
                          <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "20px", background: proj.projectType === "major" ? "rgba(124,58,237,0.15)" : "rgba(56,189,248,0.1)", color: proj.projectType === "major" ? "#7C3AED" : "#0EA5E9", fontWeight: 600 }}>
                            {proj.projectType}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "6px", marginTop: "10px", flexWrap: "wrap" }}>
                        <button onClick={() => handleStartEditProject(proj)} className="btn-secondary" style={{ marginTop: 0, padding: "4px 10px", fontSize: "12px" }}>Edit</button>
                        <button onClick={() => handleToggleProjectStatus(proj.id, proj.status)} className="btn-secondary" style={{ marginTop: 0, padding: "4px 10px", fontSize: "12px" }}>
                          {proj.status === "active" ? "Pause" : "Activate"}
                        </button>
                        <button onClick={() => handleToggleProjectType(proj.id, proj.projectType)} className="btn-secondary" style={{ marginTop: 0, padding: "4px 10px", fontSize: "12px" }}>
                          → {proj.projectType === "mini" ? "Major" : "Mini"}
                        </button>
                        {proj.status !== "archived" && (
                          <button onClick={() => handleDeleteProject(proj.id, proj.name)} className="btn-secondary" style={{ marginTop: 0, padding: "4px 10px", fontSize: "12px", color: "#EF4444", borderColor: "rgba(239,68,68,0.2)" }}>Archive</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "resources" && <AdminContentManager kind="resource" entries={resources.map((item) => ({ ...item, description: item.description ?? "" }))} />}
      {activeTab === "notes" && <AdminContentManager kind="note" entries={notes.map((item) => ({ ...item, description: item.description ?? "" }))} />}
      {activeTab === "posts" && <AdminContentManager kind="post" entries={posts.map((item) => ({ ...item, description: item.excerpt ?? "" }))} />}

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
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                      <span className={`status-pill status-${inq.status}`} style={{ fontSize: "11px", padding: "2px 8px" }}>
                        {inq.status === "accepted" ? "Accepted" : inq.status === "declined" ? "Declined" : "Pending"}
                      </span>
                      {inq.status === "pending" && (
                        <>
                          <button className="btn-secondary" style={{ marginTop: 0, padding: "4px 8px", fontSize: "11px", color: "#047857", borderColor: "rgba(4, 120, 87, 0.2)" }} onClick={() => handleAcceptInquiry(inq.id)}>Accept</button>
                          <button className="btn-secondary" style={{ marginTop: 0, padding: "4px 8px", fontSize: "11px", color: "#B91C1C", borderColor: "rgba(185, 28, 28, 0.2)" }} onClick={() => handleDeclineInquiry(inq.id)}>Decline</button>
                        </>
                      )}
                      <span style={{ fontSize: "12px", color: "var(--text-mute)" }}>{new Date(inq.createdAt).toLocaleString("en-IN")}</span>
                      <button className="btn-secondary" style={{ marginTop: 0, padding: "4px 8px", fontSize: "11px", color: "#EF4444", borderColor: "rgba(239, 68, 68, 0.2)" }} onClick={() => handleDeleteInquiry(inq.id)}>Delete</button>
                    </div>
                  </div>
                  <p style={{ whiteSpace: "pre-wrap", fontSize: "14px", color: "var(--text-soft)", background: "var(--surface)", padding: "12px 16px", borderRadius: "8px", border: "1px solid var(--line)" }}>{inq.message}</p>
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
                      <span className={`status-pill ${rev.approved ? "status-paid" : "status-pending"}`}>{rev.approved ? "Approved" : "Pending"}</span>
                      <button className="btn-secondary" style={{ marginTop: 0, padding: "6px 12px", fontSize: "12px" }} onClick={() => handleToggleReview(rev.id)}>{rev.approved ? "Reject" : "Approve"}</button>
                      <button className="btn-secondary" style={{ marginTop: 0, padding: "6px 12px", fontSize: "12px", color: "#EF4444", borderColor: "rgba(239, 68, 68, 0.2)" }} onClick={() => handleDeleteReview(rev.id)}>Delete</button>
                    </div>
                  </div>
                  <div style={{ color: "#FBBF24", fontSize: "15px", marginBottom: "8px" }}>{"★".repeat(rev.stars)}</div>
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
            <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "24px" }}>
              <h3 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "16px" }}>Add Coupon Code</h3>
              {couponError && <div className="alert alert-error" style={{ marginBottom: "16px", padding: "8px 12px", fontSize: "13px" }}>{couponError}</div>}
              <form onSubmit={handleCreateCouponSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div>
                  <label className="input-label" htmlFor="cp-code" style={{ fontSize: "12px" }}>Coupon Code *</label>
                  <input id="cp-code" name="code" type="text" placeholder="e.g. BTECH15" required className="input-field" style={{ textTransform: "uppercase" }} />
                </div>
                <div>
                  <label className="input-label" htmlFor="cp-pct" style={{ fontSize: "12px" }}>Discount % *</label>
                  <input id="cp-pct" name="discountPercent" type="number" min="1" max="100" placeholder="e.g. 15" required className="input-field" />
                </div>
                <div>
                  <label className="input-label" htmlFor="cp-min" style={{ fontSize: "12px" }}>Min Projects Required</label>
                  <input id="cp-min" name="minProjects" type="number" min="1" defaultValue="2" required className="input-field" />
                </div>
                <div>
                  <label className="input-label" htmlFor="cp-maxuse" style={{ fontSize: "12px" }}>Max Usages (blank = unlimited)</label>
                  <input id="cp-maxuse" name="maxUsages" type="number" min="1" placeholder="e.g. 50" className="input-field" />
                </div>
                <div>
                  <label className="input-label" htmlFor="cp-expires" style={{ fontSize: "12px" }}>Expiry Date (blank = never)</label>
                  <input id="cp-expires" name="expiresAt" type="date" className="input-field" />
                </div>
                <button type="submit" className="btn-primary btn-primary--accent" style={{ marginTop: "4px", width: "100%" }}>Create Coupon</button>
              </form>
            </div>

            <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "24px" }}>
              <h3 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "16px" }}>Existing Coupons</h3>
              {initialCoupons.length === 0 ? (
                <p style={{ color: "var(--text-soft)", fontSize: "14px" }}>No coupons created yet.</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13.5px" }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid var(--line)", color: "var(--text-mute)", textAlign: "left" }}>
                        <th style={{ padding: "10px 8px" }}>Code</th>
                        <th style={{ padding: "10px 8px" }}>Disc.</th>
                        <th style={{ padding: "10px 8px" }}>Used / Max</th>
                        <th style={{ padding: "10px 8px" }}>Expires</th>
                        <th style={{ padding: "10px 8px" }}>Status</th>
                        <th style={{ padding: "10px 8px", textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {initialCoupons.map((cp) => {
                        const isExpired = cp.expiresAt && new Date() > cp.expiresAt;
                        const isExhausted = cp.maxUsages !== null && cp.usageCount >= cp.maxUsages;
                        return (
                          <tr key={cp.id} style={{ borderBottom: "1px solid var(--line)" }}>
                            <td style={{ padding: "12px 8px", fontWeight: 600 }}>{cp.code}</td>
                            <td style={{ padding: "12px 8px" }}>{cp.discountPercent}%</td>
                            <td style={{ padding: "12px 8px" }}>{cp.usageCount} / {cp.maxUsages ?? "∞"}</td>
                            <td style={{ padding: "12px 8px", fontSize: "12px", color: isExpired ? "#EF4444" : "var(--text-soft)" }}>
                              {cp.expiresAt ? new Date(cp.expiresAt).toLocaleDateString("en-IN") : "Never"}
                              {isExpired && " (expired)"}
                            </td>
                            <td style={{ padding: "12px 8px" }}>
                              <span className={`status-pill ${cp.active && !isExpired && !isExhausted ? "status-paid" : "status-cancelled"}`} style={{ fontSize: "11px", padding: "2px 8px" }}>
                                {!cp.active ? "Inactive" : isExpired ? "Expired" : isExhausted ? "Exhausted" : "Active"}
                              </span>
                            </td>
                            <td style={{ padding: "12px 8px", textAlign: "right" }}>
                              <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                                <button onClick={() => handleToggleCoupon(cp.id)} className="btn-secondary" style={{ marginTop: 0, padding: "4px 8px", fontSize: "11.5px" }}>
                                  {cp.active ? "Deactivate" : "Activate"}
                                </button>
                                <button onClick={() => handleDeleteCoupon(cp.id)} className="btn-secondary" style={{ marginTop: 0, padding: "4px 8px", fontSize: "11.5px", color: "#EF4444", borderColor: "rgba(239, 68, 68, 0.2)" }}>Delete</button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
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
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "32px" }}>
            {[
              { label: "Total Revenue", value: `₹${(totalRevenue / 100).toLocaleString("en-IN")}` },
              { label: "Awaiting Confirmation", value: pendingConfirmation, highlight: pendingConfirmation > 0 },
              { label: "Active Builds", value: pendingCount },
              { label: "Awaiting Payment", value: awaitingPaymentCount },
              { label: "Conversion Rate", value: `${conversionRate}%` },
            ].map(({ label, value, highlight }) => (
              <div key={label} style={{ background: "var(--card)", border: `1px solid ${highlight ? "rgba(251,191,36,0.4)" : "var(--line)"}`, borderRadius: "12px", padding: "24px" }}>
                <div style={{ fontFamily: "var(--mono)", fontSize: "11px", color: "var(--text-mute)", textTransform: "uppercase", letterSpacing: "0.1rem" }}>{label}</div>
                <div style={{ fontFamily: "var(--display)", fontSize: "1.8rem", fontWeight: 600, marginTop: "8px", color: highlight ? "#CA8A04" : "var(--text)" }}>{value}</div>
              </div>
            ))}
          </div>
          <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "24px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "20px" }}>Popular Projects</h3>
            {Object.keys(projectStats).length === 0 ? (
              <p style={{ color: "var(--text-soft)" }}>No project statistics yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {Object.entries(projectStats).sort((a, b) => b[1] - a[1]).map(([name, count]) => {
                  const pct = Math.round((count / initialBookings.length) * 100);
                  return (
                    <div key={name}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13.5px", marginBottom: "4px" }}>
                        <span>{name}</span>
                        <strong>{count} bookings ({pct}%)</strong>
                      </div>
                      <div style={{ width: "100%", height: "8px", background: "var(--surface)", borderRadius: "10px", overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: "var(--accent)" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── tab: Settings ── */}
      {activeTab === "settings" && (
        <div className="form-card" style={{ marginTop: 0 }}>
          <h3 style={{ fontFamily: "var(--display)", fontSize: "1.25rem", fontWeight: 600, marginBottom: "8px" }}>Global Settings</h3>
          <p style={{ color: "var(--text-soft)", fontSize: "13.5px", marginBottom: "24px" }}>
            Configure global website behavior such as pausing new booking slots.
          </p>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "12px" }}>
            <div>
              <strong style={{ fontSize: "14.5px", display: "block" }}>Pause Bookings</strong>
              <span style={{ fontSize: "13px", color: "var(--text-soft)" }}>Stop users from creating new bookings when capacity is full.</span>
            </div>
            <button
              onClick={handleToggleBookingsPaused}
              className={isBookingsPaused ? "btn-primary btn-primary--accent" : "btn-secondary"}
              style={{ marginTop: 0, background: isBookingsPaused ? "#EF4444" : "var(--card)", borderColor: isBookingsPaused ? "#EF4444" : "var(--line-2)", color: isBookingsPaused ? "#FFF" : "var(--ink)", width: "120px" }}
            >
              {isBookingsPaused ? "Paused" : "Active"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
