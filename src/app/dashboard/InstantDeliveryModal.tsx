"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Sparkles, FolderArchive, ArrowRight, Lock, Unlock } from "lucide-react";

export function InstantDeliveryModal() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const paymentStatus = searchParams.get("payment");
  const isDelivered = searchParams.get("delivered") === "true";

  const [isDismissed, setIsDismissed] = useState(false);
  const [phase, setPhase] = useState<"verifying" | "unlocking" | "delivered">("verifying");

  const isOpen = paymentStatus === "success" && !isDismissed;

  useEffect(() => {
    if (!isOpen) return;
    const t1 = setTimeout(() => setPhase("unlocking"), 1000);
    const t2 = setTimeout(() => setPhase("delivered"), 2400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isOpen]);

  function handleClose() {
    setIsDismissed(true);
    router.replace("/dashboard", { scroll: false });
  }

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
          background: "rgba(10, 10, 11, 0.85)",
          backdropFilter: "blur(12px)",
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          style={{
            maxWidth: "480px",
            width: "100%",
            background: "#141416",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            borderRadius: "20px",
            padding: "32px 28px",
            textAlign: "center",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 40px -10px rgba(96, 165, 250, 0.15)",
          }}
        >
          {/* Animated Status Icon */}
          <div style={{ position: "relative", width: "72px", height: "72px", margin: "0 auto 20px" }}>
            {phase === "verifying" && (
              <motion.div
                key="verifying"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  background: "rgba(96, 165, 250, 0.12)",
                  border: "1px solid rgba(96, 165, 250, 0.3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Lock style={{ width: 32, height: 32, color: "#60A5FA" }} />
              </motion.div>
            )}

            {phase === "unlocking" && (
              <motion.div
                key="unlocking"
                initial={{ scale: 0.8, rotate: -20, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  background: "rgba(245, 158, 11, 0.15)",
                  border: "1px solid rgba(245, 158, 11, 0.4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Unlock style={{ width: 32, height: 32, color: "#F59E0B" }} />
              </motion.div>
            )}

            {phase === "delivered" && (
              <motion.div
                key="delivered"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: [0.5, 1.15, 1], opacity: 1 }}
                transition={{ duration: 0.4 }}
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  background: "rgba(34, 197, 94, 0.15)",
                  border: "1px solid rgba(34, 197, 94, 0.4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CheckCircle2 style={{ width: 36, height: 36, color: "#22C55E" }} />
              </motion.div>
            )}
          </div>

          {/* Heading and description */}
          {phase === "verifying" && (
            <div>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "8px" }}>Payment Confirmed</h3>
              <p style={{ fontSize: "14px", color: "var(--text-soft)" }}>Verifying your transaction with bank ledger…</p>
            </div>
          )}

          {phase === "unlocking" && (
            <div>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "8px" }}>Unlocking Project Files</h3>
              <p style={{ fontSize: "14px", color: "var(--text-soft)" }}>
                Decrypting your source code, setup notes & assets…
              </p>
              <div
                style={{
                  width: "100%",
                  height: "4px",
                  background: "rgba(255,255,255,0.08)",
                  borderRadius: "999px",
                  marginTop: "16px",
                  overflow: "hidden",
                }}
              >
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1.2, ease: "easeInOut" }}
                  style={{ height: "100%", background: "var(--accent)" }}
                />
              </div>
            </div>
          )}

          {phase === "delivered" && (
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "4px 12px",
                  borderRadius: "999px",
                  background: "rgba(34, 197, 94, 0.15)",
                  color: "#4ADE80",
                  fontSize: "12px",
                  fontWeight: 600,
                  marginBottom: "12px",
                }}
              >
                <Sparkles style={{ width: 14, height: 14 }} /> Instant Delivery Activated
              </div>
              <h3 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "8px", letterSpacing: "-0.02em" }}>
                Your Project Is Ready! 🎉
              </h3>
              <p style={{ fontSize: "14px", color: "var(--text-soft)", marginBottom: "24px", lineHeight: 1.5 }}>
                {isDelivered
                  ? "All source code files, repository links, and setup guides are now permanently unlocked below on your dashboard."
                  : "Your payment was received successfully and your project files are unlocked."}
              </p>

              <button
                onClick={handleClose}
                className="btn-primary btn-primary--accent"
                style={{
                  width: "100%",
                  marginTop: 0,
                  padding: "12px 20px",
                  fontSize: "14.5px",
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                }}
              >
                <FolderArchive style={{ width: 18, height: 18 }} /> View My Project Files <ArrowRight style={{ width: 16, height: 16 }} />
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
