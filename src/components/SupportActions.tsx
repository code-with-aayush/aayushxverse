"use client";

import { useState, useActionState } from "react";
import { submitSupportMessage, submitDemoCallRequest } from "@/app/actions";

export function SupportActions() {
  const [supportOpen, setSupportOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);

  const [supportState, supportAction, supportPending] = useActionState(
    async (_prev: unknown, fd: FormData) => submitSupportMessage(fd),
    { ok: false, error: "" }
  );

  const [demoState, demoAction, demoPending] = useActionState(
    async (_prev: unknown, fd: FormData) => submitDemoCallRequest(fd),
    { ok: false, error: "" }
  );

  return (
    <section 
      style={{
        background: "#0F284D",
        backgroundImage: "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
        backgroundSize: "28px 28px",
        padding: "80px 24px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
        borderTop: "1px solid rgba(255,255,255,0.1)",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <div 
        style={{
          background: "#FFFFFF",
          borderRadius: "24px",
          boxShadow: "0 20px 48px rgba(10, 15, 30, 0.25)",
          width: "100%",
          maxWidth: "480px",
          padding: "40px 32px",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <h3 
          style={{
            fontFamily: "var(--display)",
            fontSize: "24px",
            fontWeight: 800,
            color: "#0F2942",
            marginBottom: "12px",
            letterSpacing: "-0.02em",
          }}
        >
          Still Have Questions?
        </h3>
        <p 
          style={{
            color: "#5C6F84",
            fontSize: "14.5px",
            lineHeight: 1.55,
            marginBottom: "28px",
            maxWidth: "340px",
          }}
        >
          Our team is here to help you choose the right plan for your interview preparation needs.
        </p>

        <button 
          onClick={() => setSupportOpen(true)}
          style={{
            background: "#1E70C5",
            color: "#FFFFFF",
            padding: "13px 24px",
            border: "none",
            borderRadius: "10px",
            fontWeight: 600,
            fontSize: "14.5px",
            width: "100%",
            cursor: "pointer",
            marginBottom: "12px",
            fontFamily: "var(--sans)",
            transition: "background 0.2s",
          }}
          onMouseOver={(e) => (e.currentTarget.style.background = "#185EA7")}
          onMouseOut={(e) => (e.currentTarget.style.background = "#1E70C5")}
        >
          Contact Support
        </button>

        <button 
          onClick={() => setDemoOpen(true)}
          style={{
            background: "#FFFFFF",
            color: "#1E70C5",
            padding: "13px 24px",
            border: "1.5px solid #1E70C5",
            borderRadius: "10px",
            fontWeight: 600,
            fontSize: "14.5px",
            width: "100%",
            cursor: "pointer",
            fontFamily: "var(--sans)",
            transition: "background 0.2s, border-color 0.2s",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = "rgba(30, 112, 197, 0.05)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = "#FFFFFF";
          }}
        >
          Schedule Demo Call
        </button>
      </div>

      {/* ── MODAL: CONTACT SUPPORT ── */}
      {supportOpen && (
        <div 
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(10, 15, 30, 0.75)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px",
          }}
        >
          <div 
            className="form-card"
            style={{
              width: "100%",
              maxWidth: "460px",
              marginTop: 0,
              background: "var(--card)",
              border: "1px solid var(--line)",
              borderRadius: "16px",
              boxShadow: "var(--shadow-xl)",
              padding: "28px",
              position: "relative",
            }}
          >
            <button 
              onClick={() => setSupportOpen(false)}
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                background: "transparent",
                border: "none",
                color: "var(--text-mute)",
                fontSize: "18px",
                cursor: "pointer",
              }}
            >
              ✕
            </button>

            <h3 style={{ fontFamily: "var(--display)", fontSize: "1.35rem", fontWeight: 700, marginBottom: "8px", color: "var(--text)" }}>
              Contact Support
            </h3>
            <p style={{ color: "var(--text-soft)", fontSize: "13.5px", marginBottom: "20px" }}>
              Send us a message and we will get back to you within a few hours.
            </p>

            {supportState.ok ? (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#ECFDF5", color: "#047857", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 20, marginBottom: "12px" }}>✓</div>
                <h4 style={{ fontWeight: 600, fontSize: "15px", marginBottom: "4px" }}>Message Sent!</h4>
                <p style={{ color: "var(--text-soft)", fontSize: "13px" }}>We will reply to your email shortly.</p>
              </div>
            ) : (
              <form action={supportAction} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {supportState.error && <div className="alert alert-error" style={{ margin: "0 0 8px 0", padding: "8px 12px", fontSize: "13px" }}>{supportState.error}</div>}

                {/* Honeypot */}
                <div style={{ display: "none" }} aria-hidden="true">
                  <label htmlFor="support_confirm_email">Leave blank</label>
                  <input id="support_confirm_email" name="confirm_email" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <div>
                  <label className="input-label" htmlFor="sup-name" style={{ fontSize: "12px" }}>Your Name</label>
                  <input id="sup-name" name="name" type="text" required maxLength={100} className="input-field" placeholder="Rahul Kumar" style={{ fontSize: "13.5px", height: "38px" }} />
                </div>

                <div>
                  <label className="input-label" htmlFor="sup-email" style={{ fontSize: "12px" }}>Email Address</label>
                  <input id="sup-email" name="email" type="email" required maxLength={254} className="input-field" placeholder="rahul@example.com" style={{ fontSize: "13.5px", height: "38px" }} />
                </div>

                <div>
                  <label className="input-label" htmlFor="sup-msg" style={{ fontSize: "12px" }}>How can we help you?</label>
                  <textarea id="sup-msg" name="message" required minLength={10} maxLength={2000} className="input-field" rows={4} placeholder="Ask about syllabus alignment, custom requirements, setup support..." style={{ fontSize: "13.5px", resize: "none" }} />
                </div>

                <button 
                  type="submit" 
                  disabled={supportPending} 
                  className="btn-primary" 
                  style={{ width: "100%", marginTop: "8px", height: "40px", fontSize: "14px" }}
                >
                  {supportPending ? "Sending message..." : "Send Message"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ── MODAL: SCHEDULE DEMO CALL ── */}
      {demoOpen && (
        <div 
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(10, 15, 30, 0.75)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px",
          }}
        >
          <div 
            className="form-card"
            style={{
              width: "100%",
              maxWidth: "460px",
              marginTop: 0,
              background: "var(--card)",
              border: "1px solid var(--line)",
              borderRadius: "16px",
              boxShadow: "var(--shadow-xl)",
              padding: "28px",
              position: "relative",
            }}
          >
            <button 
              onClick={() => setDemoOpen(false)}
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                background: "transparent",
                border: "none",
                color: "var(--text-mute)",
                fontSize: "18px",
                cursor: "pointer",
              }}
            >
              ✕
            </button>

            <h3 style={{ fontFamily: "var(--display)", fontSize: "1.35rem", fontWeight: 700, marginBottom: "8px", color: "var(--text)" }}>
              Schedule Demo Call
            </h3>
            <p style={{ color: "var(--text-soft)", fontSize: "13.5px", marginBottom: "20px" }}>
              Book a quick 10-minute slot where I'll demo the project and answer your Qs.
            </p>

            {demoState.ok ? (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#ECFDF5", color: "#047857", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 20, marginBottom: "12px" }}>✓</div>
                <h4 style={{ fontWeight: 600, fontSize: "15px", marginBottom: "4px" }}>Request Received!</h4>
                <p style={{ color: "var(--text-soft)", fontSize: "13px" }}>I will confirm the Meet slot on WhatsApp shortly.</p>
              </div>
            ) : (
              <form action={demoAction} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {demoState.error && <div className="alert alert-error" style={{ margin: "0 0 8px 0", padding: "8px 12px", fontSize: "13px" }}>{demoState.error}</div>}

                {/* Honeypot */}
                <div style={{ display: "none" }} aria-hidden="true">
                  <label htmlFor="demo_confirm_email">Leave blank</label>
                  <input id="demo_confirm_email" name="confirm_email" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <div>
                  <label className="input-label" htmlFor="dem-name" style={{ fontSize: "11px" }}>Your Name</label>
                  <input id="dem-name" name="name" type="text" required maxLength={100} className="input-field" placeholder="Rahul Kumar" style={{ fontSize: "13px", height: "36px" }} />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label className="input-label" htmlFor="dem-email" style={{ fontSize: "11px" }}>Email</label>
                    <input id="dem-email" name="email" type="email" required maxLength={254} className="input-field" placeholder="rahul@example.com" style={{ fontSize: "13px", height: "36px" }} />
                  </div>
                  <div>
                    <label className="input-label" htmlFor="dem-phone" style={{ fontSize: "11px" }}>WhatsApp Number</label>
                    <input id="dem-phone" name="phone" type="tel" required minLength={10} maxLength={20} className="input-field" placeholder="9876543210" style={{ fontSize: "13px", height: "36px" }} />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label className="input-label" htmlFor="dem-date" style={{ fontSize: "11px" }}>Date</label>
                    <input id="dem-date" name="date" type="date" required className="input-field" style={{ fontSize: "13px", height: "36px", color: "var(--text)" }} min={new Date().toISOString().split("T")[0]} />
                  </div>
                  <div>
                    <label className="input-label" htmlFor="dem-time" style={{ fontSize: "11px" }}>Preferred Time</label>
                    <select id="dem-time" name="timeSlot" required className="input-field" style={{ fontSize: "13px", height: "36px", background: "var(--card)", color: "var(--text)" }}>
                      <option value="">Choose slot</option>
                      <option value="11 AM - 1 PM">11 AM - 1 PM</option>
                      <option value="1 PM - 3 PM">1 PM - 3 PM</option>
                      <option value="3 PM - 5 PM">3 PM - 5 PM</option>
                      <option value="5 PM - 7 PM">5 PM - 7 PM</option>
                      <option value="7 PM - 9 PM">7 PM - 9 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="input-label" htmlFor="dem-notes" style={{ fontSize: "11px" }}>Questions / Special Notes (Optional)</label>
                  <textarea id="dem-notes" name="notes" maxLength={1000} className="input-field" rows={2} placeholder="Which project demo do you want to see?" style={{ fontSize: "13px", resize: "none" }} />
                </div>

                <button 
                  type="submit" 
                  disabled={demoPending} 
                  className="btn-primary" 
                  style={{ width: "100%", marginTop: "6px", height: "38px", fontSize: "13.5px" }}
                >
                  {demoPending ? "Scheduling..." : "Request Demo Call"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
