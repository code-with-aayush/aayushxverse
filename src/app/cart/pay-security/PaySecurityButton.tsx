"use client";

import { useState } from "react";

type Props = {
  securityOrderId: string;
  razorpayKeyId: string;
  amountPaise: number;
};

export function PaySecurityButton({ securityOrderId, razorpayKeyId, amountPaise }: Props) {
  const [loading, setLoading] = useState(false);

  async function handlePay() {
    setLoading(true);
    const R = window.Razorpay;
    if (!R) {
      window.alert("Razorpay checkout failed to load. Refresh the page.");
      setLoading(false);
      return;
    }
    const checkout = new R({
      key: razorpayKeyId,
      order_id: securityOrderId,
      amount: amountPaise,
      currency: "INR",
      name: "Aayushxverse",
      description: `Batch Booking Security Deposit (₹${Math.round(amountPaise / 100)})`,
      handler: async (response: {
        razorpay_payment_id: string;
        razorpay_order_id: string;
        razorpay_signature: string;
      }) => {
        const verifyRes = await fetch("/api/razorpay/verify-security", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingId: "placeholder", // verify endpoint will match orderId
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
            isBatch: true,
          }),
        });
        if (verifyRes.ok) {
          // Clear cart items from localStorage on checkout success
          try {
            localStorage.removeItem("aayushxverse_cart");
            localStorage.removeItem("devprojects_cart");
            window.dispatchEvent(new Event("cart-updated"));
          } catch {}
          window.location.href = "/book/success?security=paid";
        } else {
          const verifyErr = (await verifyRes.json().catch(() => ({}))) as { error?: string };
          window.alert(verifyErr.error ?? "Security payment verification failed. Contact admin.");
          window.location.href = "/dashboard?security=failed";
        }
      },
      modal: {
        ondismiss: () => {
          setLoading(false);
        },
      },
    });
    checkout.open();
  }

  return (
    <button onClick={handlePay} disabled={loading} className="btn-primary btn-primary--accent" style={{ marginTop: 0 }}>
      {loading ? "Opening checkout..." : `Pay ₹${Math.round(amountPaise / 100)} Security Deposit →`}
    </button>
  );
}
