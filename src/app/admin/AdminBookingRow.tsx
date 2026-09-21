"use client";

import { useState, useTransition } from "react";
import {
  confirmBooking,
  deleteBooking,
  markDemoReady,
  rejectBooking,
  setStatus,
} from "./actions";
import {
  AdminDeliveryManager,
  type DeliveryItem,
  type DraftDeliveryItem,
} from "./AdminDeliveryManager";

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
  deliveryItems: DeliveryItem[];
};

export function AdminBookingRow(p: Props) {
  const [expanded, setExpanded] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [demoUrl, setDemoUrl] = useState(p.demoUrl ?? "");
  const [draftItems, setDraftItems] = useState<DraftDeliveryItem[]>([]);
  const [deleted, setDeleted] = useState(false);

  const rupees = p.totalAmount ? Math.round(p.totalAmount / 100) : 0;
  const isAwaitingConfirmation = p.status === "confirmation_pending";
  const canDeliver = !isAwaitingConfirmation && p.status !== "cancelled";
  const totalItemsCount = p.deliveryItems.length + draftItems.length;

  function handleConfirm() {
    setError(null);
    startTransition(async () => {
      const result = await confirmBooking(p.bookingId);
      if (!result.ok) setError(result.error);
      else setSuccess("Booking confirmed. Confirmation email sent.");
    });
  }

  function handleReject() {
    const reason = window.prompt("Optional rejection reason") ?? undefined;
    setError(null);
    startTransition(async () => {
      const result = await rejectBooking(p.bookingId, reason || undefined);
      if (!result.ok) setError(result.error);
      else setSuccess("Booking rejected. Student notified.");
    });
  }

  function handleMarkDemo() {
    const formData = new FormData();
    formData.set("bookingId", p.bookingId);
    formData.set("demoUrl", demoUrl);
    if (draftItems.length > 0) {
      formData.set("items", JSON.stringify(draftItems));
    }
    setError(null);
    startTransition(async () => {
      const result = await markDemoReady(formData);
      if (!result.ok) setError(result.error);
      else {
        setDraftItems([]);
        setSuccess("Demo link sent to student and deliverables saved.");
      }
    });
  }

  function handleStatus(status: string) {
    const formData = new FormData();
    formData.set("bookingId", p.bookingId);
    formData.set("status", status);
    formData.set("demoUrl", demoUrl);
    setError(null);
    startTransition(async () => {
      const result = await setStatus(formData);
      if (!result.ok) setError(result.error);
      else setSuccess("Booking updated.");
    });
  }

  function handleDelete() {
    if (!window.confirm("Permanently delete this cancelled booking? This cannot be undone.")) return;
    startTransition(async () => {
      const result = await deleteBooking(p.bookingId);
      if (!result.ok) setError(result.error);
      else setDeleted(true);
    });
  }

  if (deleted) return null;

  return (
    <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "16px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "var(--display)", fontWeight: 600, fontSize: "15px" }}>{p.projectName}</div>
          <div style={{ fontSize: "13px", color: "var(--text-soft)", marginTop: "2px" }}>
            {p.userName ?? p.userEmail} · {p.userPhone ?? "-"} · {p.college ?? "-"}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <span className={"status-pill status-" + p.status}>{p.statusLabel}</span>
          <span style={{ fontFamily: "var(--mono)", fontSize: "13px", color: "var(--text-soft)" }}>₹{rupees.toLocaleString("en-IN")}</span>
          {isAwaitingConfirmation && (
            <>
              <button onClick={handleConfirm} disabled={isPending} className="btn-primary" style={{ marginTop: 0, padding: "6px 14px", fontSize: "13px" }}>
                Confirm
              </button>
              <button onClick={handleReject} disabled={isPending} className="btn-secondary" style={{ marginTop: 0, padding: "6px 14px", fontSize: "13px", color: "#B91C1C" }}>
                Reject
              </button>
            </>
          )}
          <button onClick={() => setExpanded((value) => !value)} className="btn-secondary" style={{ marginTop: 0, padding: "6px 12px", fontSize: "13px" }}>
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
              <div style={{ fontSize: "11px", color: "var(--text-mute)", textTransform: "uppercase", marginBottom: "4px" }}>Email</div>
              <a href={"mailto:" + p.userEmail} style={{ color: "var(--accent)" }}>{p.userEmail}</a>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "var(--text-mute)", textTransform: "uppercase", marginBottom: "4px" }}>Booked</div>
              {p.createdAt.toLocaleString("en-IN")}
            </div>
          </div>

          {!isAwaitingConfirmation && (
            <>
              <label className="input-label" htmlFor={"demo-" + p.bookingId}>Demo URL</label>
              <input
                id={"demo-" + p.bookingId}
                className="input-field"
                type="url"
                value={demoUrl}
                onChange={(event) => setDemoUrl(event.target.value)}
                placeholder="https://project.vercel.app"
              />
              {totalItemsCount === 0 ? (
                <div style={{ fontSize: "12px", color: "#F59E0B", marginTop: "6px" }}>
                  ⚠️ Upload delivery items (e.g. source code ZIP, links) in the delivery panel below before sending the demo.
                </div>
              ) : (
                <div style={{ fontSize: "12px", color: "#22C55E", marginTop: "6px" }}>
                  ✓ {totalItemsCount} delivery item{totalItemsCount === 1 ? "" : "s"} ready {draftItems.length > 0 ? `(${draftItems.length} staged to save on send)` : ""}
                </div>
              )}
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "12px" }}>
                <button
                  onClick={handleMarkDemo}
                  disabled={isPending || !demoUrl.startsWith("https://") || totalItemsCount === 0}
                  className="btn-primary"
                  style={{ marginTop: 0, fontSize: "13px" }}
                  title={totalItemsCount === 0 ? "Add at least 1 delivery item below first" : "Send demo link to student"}
                >
                  Mark demo ready & email
                </button>
                <button onClick={() => handleStatus("building")} disabled={isPending} className="btn-secondary" style={{ marginTop: 0, fontSize: "13px" }}>
                  Mark building
                </button>
                <button onClick={() => handleStatus("cancelled")} disabled={isPending} className="btn-secondary" style={{ marginTop: 0, fontSize: "13px", color: "#B91C1C" }}>
                  Cancel
                </button>
              </div>
            </>
          )}

          {canDeliver && (
            <AdminDeliveryManager
              bookingId={p.bookingId}
              deliveryItems={p.deliveryItems}
              draftItems={draftItems}
              setDraftItems={setDraftItems}
              onSuccess={(msg) => {
                setError(null);
                setSuccess(msg);
              }}
              onError={(msg) => {
                setSuccess(null);
                setError(msg);
              }}
            />
          )}

          {p.status === "cancelled" && (
            <div style={{ marginTop: "16px" }}>
              <button onClick={handleDelete} disabled={isPending} className="btn-secondary" style={{ color: "#B91C1C" }}>
                Delete booking permanently
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}