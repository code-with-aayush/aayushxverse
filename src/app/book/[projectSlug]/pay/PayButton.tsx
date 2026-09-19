"use client";

type Props = {
  bookingId: string;
  amountPaise: number;
  rupees: number;
  razorpayKeyId: string;
};

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
  }
}

export function PayButton({ bookingId, rupees, razorpayKeyId }: Props) {
  async function handlePay() {
    const res = await fetch("/api/razorpay/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId }),
    });
    if (!res.ok) {
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      window.alert(j.error ?? "Could not start payment. Try again.");
      return;
    }
    const data = (await res.json()) as { orderId: string; amount: number; currency: string };
    const R = window.Razorpay;
    if (!R) {
      window.alert("Razorpay checkout failed to load. Refresh the page.");
      return;
    }
    const checkout = new R({
      key: razorpayKeyId,
      order_id: data.orderId,
      amount: data.amount,
      currency: data.currency,
      name: "Aayushxverse",
      description: "Final-year project",
      handler: async (response: {
        razorpay_payment_id: string;
        razorpay_order_id: string;
        razorpay_signature: string;
      }) => {
        const verifyRes = await fetch("/api/razorpay/verify-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingId,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          }),
        });
        if (verifyRes.ok) {
          const verifyData = (await verifyRes.json().catch(() => ({}))) as { delivered?: boolean };
          window.location.href = `/dashboard?payment=success&delivered=${verifyData.delivered ? "true" : "false"}&bookingId=${bookingId}`;
        } else {
          const verifyErr = (await verifyRes.json().catch(() => ({}))) as { error?: string };
          window.alert(verifyErr.error ?? "Payment verification failed. Contact admin.");
          window.location.href = "/dashboard?payment=failed";
        }
      },
      modal: {
        ondismiss: () => {
          window.location.href = "/dashboard?payment=cancelled";
        },
      },
    });
    checkout.open();
  }

  return (
    <button onClick={handlePay} className="btn-primary btn-primary--accent" style={{ marginTop: 0 }}>
      Pay ₹{rupees.toLocaleString("en-IN")} via Razorpay
    </button>
  );
}
