"use client";

import { useState, useTransition } from "react";
import { markDemoReady, setStatus, confirmBooking, rejectBooking, deleteBooking } from "./actions";

type Props = {
  bookingId: string;
  projectName: string;
  projectSlug: string;
  userName: string | null;
  userEmail: string;
  userPhone: string | null;
  college: string | null;
  status: string;
  statusLabel: string;
  demoUrl: string | null;
  totalAmount: number | null;
  notes: string | null;
  createdAt: Date;
};

export function AdminBookingRow(p: Props) {
  const [expanded, setExpanded] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [demoUrl, setDemoUrl] = useState(p.demoUrl ?? "");
  const [deleted, setDeleted] = useState(false);

  const rupees = p.totalAmount ? Math.round(p.totalAmount / 100) : 0;
  const isAwaitingConfirmation = p.status === "confirmation_pending";

  function handleConfirm() {
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const r = await confirmBooking(p.bookingId);
      if (!r.ok) setError(r.error);
      else setSuccess("Booking confirmed! Confirmation email sent to student.");
    });
  }

  function handleReject() {
    setError(null);
    setSuccess(null);
    const reason = window.prompt("Optional: Enter rejection reason (shown in email to student)") ?? undefined;
    startTransition(async () => {
      const r = await rejectBooking(p.bookingId, reason || undefined);
      if (!r.ok) setError(r.error);
      else setSuccess("Booking rejected. Student has been notified.");
    });
  }

  function handleMarkDemo() {
    setError(null);
    setSuccess(null);
    const fd = new FormData();
    fd.set("bookingId", p.bookingId);
    fd.set("demoUrl", demoUrl);
    startTransition(async () => {
      const r = await markDemoReady(fd);
      if (!r.ok) setError(r.error);
    });
  }

  function handleStatus(status: string) {
    setError(null);
    setSuccess(null);
    const fd = new FormData();
    fd.set("bookingId", p.bookingId);
    fd.set("status", status);
    fd.set("demoUrl", demoUrl);
    startTransition(async () => {
      const r = await setStatus(fd);
      if (!r.ok) setError(r.error);
    });
  }

  function handleDelete() {
    const confirmed = window.confirm(
      `Permanently delete this booking for "${p.projectName}"? This cannot be undone.`
    );
    if (!confirmed) return;
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const r = await deleteBooking(p.bookingId);
      if (!r.ok) setError(r.error);
      else setDeleted(true);
    });
  }

  if (deleted) return null;

  return (
    <div style={{ background: "var(--card)", border: `1px solid ${isAwaitingConfirmation ? "rgba(251,191,36,0.4)" : "var(--line)"}`, borderRadius: "12px", padding: "16px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "var(--display)", fontWeight: 600, fontSize: "15px" }}>{p.projectName}</div>
          <div style={{ fontSize: "13px", color: "var(--text-soft)", marginTop: "2px" }}>
            {p.userName ?? p.userEmail} · {p.userPhone ?? "—"} · {p.college ?? "—"}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <span className={`status-pill status-${p.status}`}>{p.statusLabel}</span>
          <span style={{ fontFamily: "var(--mono)", fontSize: "13px", color: "var(--text-soft)" }}>₹{rupees.toLocaleString("en-IN")}</span>

          {/* Quick Confirm / Reject for confirmation_pending */}
          {isAwaitingConfirmation && (
            <>
              <button
                onClick={handleConfirm}
                disabled={isPending}
                style={{ marginTop: 0, padding: "6px 14px", fontSize: "13px", background: "#047857", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 }}
              >
                ✓ Confirm
              </button>
              <button
                onClick={handleReject}
                disabled={isPending}
                style={{ marginTop: 0, padding: "6px 14px", fontSize: "13px", background: "#B91C1C", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 }}
              >
                ✗ Reject
              </button>
            </>
          )}

          <button onClick={() => setExpanded((x) => !x)} className="btn-secondary" style={{ marginTop: 0, padding: "6px 12px", fontSize: "13px" }}>
            {expanded ? "Hide" : "Manage"}
          </button>
        </div>
      </div>

      {(error || success) && (
        <div style={{ marginTop: "10px" }}>
          {error && <div className="alert alert-error" style={{ padding: "8px 12px", fontSize: "13px" }}>{error}</div>}
          {success && <div className="alert alert-success" style={{ padding: "8px 12px", fontSize: "13px" }}>{success}</div>}
        </div>
      )}

      {expanded && (
        <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid var(--line)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px", fontSize: "13.5px" }}>
            <div>
              <div style={{ fontFamily: "var(--mono)", fontSize: "11px", color: "var(--text-mute)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>Email</div>
              <a href={`mailto:${p.userEmail}`} style={{ color: "var(--accent)" }}>{p.userEmail}</a>
            </div>
            <div>
              <div style={{ fontFamily: "var(--mono)", fontSize: "11px", color: "var(--text-mute)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>Phone</div>
              {p.userPhone ? <a href={`https://wa.me/${p.userPhone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent)" }}>{p.userPhone} (WhatsApp)</a> : "—"}
            </div>
            <div>
              <div style={{ fontFamily: "var(--mono)", fontSize: "11px", color: "var(--text-mute)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>Booked</div>
              {p.createdAt.toLocaleString("en-IN")}
            </div>
            <div>
              <div style={{ fontFamily: "var(--mono)", fontSize: "11px", color: "var(--text-mute)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>Notes</div>
              {p.notes || "—"}
            </div>
          </div>

          {!isAwaitingConfirmation && (
            <>
              <label className="input-label" htmlFor={`demo-${p.bookingId}`}>Demo URL (paste Vercel preview / live link)</label>
              <input
                id={`demo-${p.bookingId}`}
                className="input-field"
                type="url"
                placeholder="https://project-slug-xyz.vercel.app"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
              />
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "12px" }}>
                <button onClick={handleMarkDemo} disabled={isPending || !demoUrl.startsWith("https://")} className="btn-primary" style={{ marginTop: 0, fontSize: "13.5px", padding: "8px 14px" }}>
                  Mark demo ready & email buyer
                </button>
                <button onClick={() => handleStatus("building")} disabled={isPending} className="btn-secondary" style={{ marginTop: 0, fontSize: "13.5px", padding: "8px 14px" }}>Mark building</button>
                <button onClick={() => handleStatus("delivered")} disabled={isPending} className="btn-secondary" style={{ marginTop: 0, fontSize: "13.5px", padding: "8px 14px" }}>Mark delivered</button>
                <button onClick={() => handleStatus("cancelled")} disabled={isPending} className="btn-secondary" style={{ marginTop: 0, fontSize: "13.5px", padding: "8px 14px", color: "#B91C1C" }}>Cancel</button>
              </div>
            </>
          )}

          {p.status === "cancelled" && (
            <div style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid var(--line)" }}>
              <button
                onClick={handleDelete}
                disabled={isPending}
                style={{ padding: "7px 16px", fontSize: "13px", background: "transparent", color: "#EF4444", border: "1px solid rgba(239,68,68,0.35)", borderRadius: "8px", cursor: "pointer", fontWeight: 600, transition: "all 0.15s ease" }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(239,68,68,0.1)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
              >
                🗑 Delete booking permanently
              </button>
            </div>
          )}

          {isAwaitingConfirmation && (
            <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
              <button onClick={handleConfirm} disabled={isPending} style={{ padding: "8px 20px", fontSize: "14px", background: "#047857", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 }}>
                ✓ Confirm Booking
              </button>
              <button onClick={handleReject} disabled={isPending} style={{ padding: "8px 20px", fontSize: "14px", background: "#B91C1C", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 }}>
                ✗ Reject Booking
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
