"use client";

import { useState } from "react";
import { cancelBooking } from "./actions";

type Props = {
  bookingId: string;
};

export function CancelButton({ bookingId }: Props) {
  const [loading, setLoading] = useState(false);

  async function handleCancel() {
    const ok = window.confirm(
      "Are you sure you want to cancel this booking? This action cannot be undone."
    );
    if (!ok) return;

    setLoading(true);
    try {
      const res = await cancelBooking(bookingId);
      if (!res.ok) {
        window.alert(res.error || "Failed to cancel booking.");
      }
    } catch (e) {
      console.error(e);
      window.alert("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleCancel}
      disabled={loading}
      className="btn-secondary"
      style={{
        marginTop: 0,
        padding: "6px 12px",
        fontSize: "12.5px",
        borderColor: "rgba(239, 68, 68, 0.2)",
        color: "#EF4444",
        background: "rgba(239, 68, 68, 0.04)",
      }}
    >
      {loading ? "Cancelling..." : "Cancel booking"}
    </button>
  );
}
