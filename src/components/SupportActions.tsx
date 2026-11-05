"use client";

import { useState, useActionState } from "react";
import { CircleHelp, X } from "lucide-react";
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

  const [popoverOpen, setPopoverOpen] = useState(false);

  return (
    <>
      {/* ── FLOATING ACTION BUTTON ── */}
      <button 
        onClick={() => setPopoverOpen(!popoverOpen)}
        className="support-fab"
        aria-label="Support and Questions"
        aria-expanded={popoverOpen}
        title="Still Have Questions?"
      >
        {popoverOpen ? <X size={20} strokeWidth={2.2} aria-hidden="true" /> : <CircleHelp size={22} strokeWidth={2} aria-hidden="true" />}
      </button>

      {/* ── FLOATING POPOVER CARD ── */}
      {popoverOpen && (
        <div className="support-popover">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <h4 
              style={{
                fontFamily: "var(--display)",
                fontSize: "16px",
                fontWeight: 700,
                color: "var(--text)",
                margin: 0,
                letterSpacing: "-0.01em",
              }}
            >
              Still Have Questions?
            </h4>
            <button 
              onClick={() => setPopoverOpen(false)}
              style={{
                background: "none",
                border: "none",
                color: "var(--text-mute)",
                cursor: "pointer",
                fontSize: "14px",
                padding: "2px",
              }}
            >
              ✕
            </button>
          </div>
          <p 
            style={{
              color: "var(--text-soft)",
              fontSize: "12.5px",
              lineHeight: 1.45,
              margin: "4px 0 12px 0",
            }}
          >
            I am here to help you choose the right plan for your college project and Viva preparation needs.
          </p>

          <button 
            onClick={() => {
              setSupportOpen(true);
              setPopoverOpen(false);
            }}
            className="btn-primary"
            style={{
              padding: "10px 16px",
              fontWeight: 600,
              fontSize: "13px",
              width: "100%",
              cursor: "pointer",
              marginTop: 0,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            Contact Support
          </button>

          <button 
            onClick={() => {
              setDemoOpen(true);
              setPopoverOpen(false);
            }}
            className="btn-secondary"
            style={{
              padding: "10px 16px",
              fontWeight: 600,
              fontSize: "13px",
              width: "100%",
              cursor: "pointer",
              marginTop: 0,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            Schedule Demo Call
          </button>
        </div>
      )}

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
              Book a quick 10-minute slot where I&apos;ll demo the project and answer your Qs.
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
    </>
  );
}
