"use client";

import { useActionState } from "react";
import { submitCustomRequest, type CustomRequestResult } from "./actions";

const initial: CustomRequestResult = { ok: false, error: "" } as CustomRequestResult;

export function CustomBuildForm() {
  const [state, formAction, pending] = useActionState<CustomRequestResult, FormData>(
    async (_prev, fd) => submitCustomRequest(fd),
    initial
  );

  if (state.ok) {
    return (
      <div className="form-card" style={{ marginTop: 0, textAlign: "center" }}>
        <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#ECFDF5", color: "#047857", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 24, marginBottom: "12px" }}>✓</div>
        <h2 style={{ fontFamily: "var(--display)", fontSize: "1.2rem", fontWeight: 600, marginBottom: "8px" }}>Custom Request Submitted</h2>
        <p style={{ color: "var(--text-soft)", fontSize: "14.5px" }}>
          I will review your project requirements and reach out with a custom quote within a few hours.
        </p>
      </div>
    );
  }

  const fe = (state as { fieldErrors?: Record<string, string> }).fieldErrors ?? {};
  const errorMsg = state.ok ? "" : state.error;

  return (
    <form action={formAction} className="form-card" style={{ marginTop: 0, display: "flex", flexDirection: "column", gap: "20px" }}>
      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      {/* Honeypot field for bot protection */}
      <div style={{ display: "none" }} aria-hidden="true">
        <label htmlFor="confirm_email">Leave this field blank</label>
        <input id="confirm_email" name="confirm_email" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <div>
          <label className="input-label" htmlFor="cb-name">Your Name</label>
          <input id="cb-name" name="name" className="input-field" type="text" required maxLength={100} placeholder="e.g. Rahul Kumar" />
          {fe.name && <div className="alert alert-error" style={{ marginTop: "6px" }}>{fe.name}</div>}
        </div>

        <div>
          <label className="input-label" htmlFor="cb-email">Your Email ID</label>
          <input id="cb-email" name="email" className="input-field" type="email" required maxLength={254} placeholder="e.g. rahul@example.com" />
          {fe.email && <div className="alert alert-error" style={{ marginTop: "6px" }}>{fe.email}</div>}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <div>
          <label className="input-label" htmlFor="cb-domain">Project Domain</label>
          <input id="cb-domain" name="domain" className="input-field" type="text" required maxLength={100} placeholder="e.g. Web App / ML / Mobile App" />
          {fe.domain && <div className="alert alert-error" style={{ marginTop: "6px" }}>{fe.domain}</div>}
        </div>

        <div>
          <label className="input-label" htmlFor="cb-builtBefore">Have you built any project earlier?</label>
          <select id="cb-builtBefore" name="builtBefore" className="input-field" required style={{ background: "var(--card)", color: "var(--text)" }}>
            <option value="">Select option</option>
            <option value="No, this is my first project">No, this is my first project</option>
            <option value="Yes, I have basic experience">Yes, I have basic experience</option>
            <option value="Yes, I am experienced">Yes, I am experienced</option>
          </select>
          {fe.builtBefore && <div className="alert alert-error" style={{ marginTop: "6px" }}>{fe.builtBefore}</div>}
        </div>
      </div>

      <div>
        <label className="input-label" htmlFor="cb-project">What is the project?</label>
        <input id="cb-project" name="project" className="input-field" type="text" required maxLength={100} placeholder="e.g. Mandi Price Tracker / Patient Registry" />
        {fe.project && <div className="alert alert-error" style={{ marginTop: "6px" }}>{fe.project}</div>}
      </div>

      <div>
        <label className="input-label" htmlFor="cb-projectIdea">What is the project idea / core features?</label>
        <textarea id="cb-projectIdea" name="projectIdea" className="input-field" rows={4} required maxLength={2000} placeholder="Explain what the project should do, what roles are there (e.g. admin, buyer, seller), etc." style={{ resize: "vertical" }} />
        {fe.projectIdea && <div className="alert alert-error" style={{ marginTop: "6px" }}>{fe.projectIdea}</div>}
      </div>

      <div>
        <label className="input-label" htmlFor="cb-requirements">Any other requirement or description?</label>
        <textarea id="cb-requirements" name="requirements" className="input-field" rows={3} maxLength={2000} placeholder="Add any special constraints, technology preferences (e.g. MongoDB/Supabase), or college rules..." style={{ resize: "vertical" }} />
        {fe.requirements && <div className="alert alert-error" style={{ marginTop: "6px" }}>{fe.requirements}</div>}
      </div>

      <div>
        <label className="input-label" htmlFor="cb-deadline">Till when you need the project?</label>
        <input id="cb-deadline" name="deadline" className="input-field" type="text" required maxLength={100} placeholder="e.g. End of this month / 15th August" />
        {fe.deadline && <div className="alert alert-error" style={{ marginTop: "6px" }}>{fe.deadline}</div>}
      </div>

      <button type="submit" disabled={pending} className="btn-primary btn-primary--accent" style={{ marginTop: "8px" }}>
        {pending ? "Submitting Custom Request..." : "Submit Custom Build Request →"}
      </button>
    </form>
  );
}
