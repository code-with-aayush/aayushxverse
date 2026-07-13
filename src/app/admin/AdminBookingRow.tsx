"use client";

import { useState, useTransition } from "react";
import { markDemoReady, setStatus } from "./actions";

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
  const [demoUrl, setDemoUrl] = useState(p.demoUrl ?? "");

  const rupees = p.totalAmount ? Math.round(p.totalAmount / 100) : 0;

  function handleMarkDemo() {
    setError(null);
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
    const fd = new FormData();
    fd.set("bookingId", p.bookingId);
    fd.set("status", status);
    fd.set("demoUrl", demoUrl);
    startTransition(async () => {
      const r = await setStatus(fd);
      if (!r.ok) setError(r.error);
    });
  }

  return (
    <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "16px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "var(--display)", fontWeight: 600, fontSize: "15px" }}>{p.projectName}</div>
          <div style={{ fontSize: "13px", color: "var(--text-soft)", marginTop: "2px" }}>
            {p.userName ?? p.userEmail} · {p.userPhone ?? "—"} · {p.college ?? "—"}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span className={`status-pill status-${p.status}`}>{p.statusLabel}</span>
          <span style={{ fontFamily: "var(--mono)", fontSize: "13px", color: "var(--text-soft)" }}>₹{rupees.toLocaleString("en-IN")}</span>
          <button onClick={() => setExpanded((x) => !x)} className="btn-secondary" style={{ marginTop: 0, padding: "6px 12px", fontSize: "13px" }}>
            {expanded ? "Hide" : "Manage"}
          </button>
        </div>
      </div>

      {expanded && (
        <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid var(--line)" }}>
          {error && <div className="alert alert-error">{error}</div>}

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
            <button onClick={() => handleStatus("paid")} disabled={isPending} className="btn-secondary" style={{ marginTop: 0, fontSize: "13.5px", padding: "8px 14px" }}>Mark paid</button>
            <button onClick={() => handleStatus("delivered")} disabled={isPending} className="btn-secondary" style={{ marginTop: 0, fontSize: "13.5px", padding: "8px 14px" }}>Mark delivered</button>
            <button onClick={() => handleStatus("cancelled")} disabled={isPending} className="btn-secondary" style={{ marginTop: 0, fontSize: "13.5px", padding: "8px 14px", color: "#B91C1C" }}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
