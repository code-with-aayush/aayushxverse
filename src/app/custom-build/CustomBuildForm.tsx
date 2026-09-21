"use client";

import { useActionState } from "react";
import { submitCustomRequest, type CustomRequestResult } from "./actions";
import { Button } from "@/components/ui/Button";

const initial: CustomRequestResult = { ok: false, error: "" } as CustomRequestResult;

export function CustomBuildForm() {
  const [state, formAction, pending] = useActionState<CustomRequestResult, FormData>(
    async (_prev, fd) => submitCustomRequest(fd),
    initial
  );

  if (state.ok) {
    return (
      <div className="form-card" style={{ textAlign: "center", padding: "40px" }}>
        <div style={{ fontSize: "40px", color: "var(--storm)", marginBottom: "16px" }}>✓</div>
        <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "8px", color: "var(--text)" }}>Custom request submitted</h2>
        <p style={{ color: "var(--text-soft)", fontSize: "14px", lineHeight: 1.6 }}>
          I will review your project requirements and reach out with a custom quote within a few hours.
        </p>
      </div>
    );
  }

  const fe = (state as { fieldErrors?: Record<string, string> }).fieldErrors ?? {};
  const errorMsg = state.ok ? "" : state.error;

  return (
    <form action={formAction} className="form-card animate-pulse-once" style={{ display: "flex", flexDirection: "column", gap: "20px" }} noValidate>
      {errorMsg && <div className="alert alert-error" style={{ marginBottom: "10px" }}>{errorMsg}</div>}

      {/* Honeypot field for bot protection */}
      <div style={{ display: "none" }} aria-hidden="true">
        <label htmlFor="confirm_email">Leave this field blank</label>
        <input id="confirm_email" name="confirm_email" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {/* Name and Email side-by-side */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="input-label" htmlFor="cb-name">Name</label>
          <input
            id="cb-name"
            name="name"
            className="input-field"
            type="text"
            required
            maxLength={100}
            placeholder="Your name"
          />
          {fe.name && <p className="input-error" style={{ color: "#EF4444", fontSize: "12px", marginTop: "4px" }}>{fe.name}</p>}
        </div>

        <div>
          <label className="input-label" htmlFor="cb-email">Email</label>
          <input
            id="cb-email"
            name="email"
            className="input-field"
            type="email"
            required
            maxLength={254}
            placeholder="you@email.com"
          />
          {fe.email && <p className="input-error" style={{ color: "#EF4444", fontSize: "12px", marginTop: "4px" }}>{fe.email}</p>}
        </div>
      </div>

      {/* Project Domain */}
      <div>
        <label className="input-label" htmlFor="cb-domain">Project Domain</label>
        <input
          id="cb-domain"
          name="domain"
          className="input-field"
          type="text"
          required
          maxLength={100}
          placeholder="e.g. Healthcare, FinTech, EdTech"
        />
        {fe.domain && <p className="input-error" style={{ color: "#EF4444", fontSize: "12px", marginTop: "4px" }}>{fe.domain}</p>}
      </div>

      {/* Preferred Tech Stack */}
      <div>
        <label className="input-label" htmlFor="cb-techStack">Preferred Tech Stack</label>
        <input
          id="cb-techStack"
          name="techStack"
          className="input-field"
          type="text"
          required
          maxLength={100}
          placeholder="e.g. MERN, Python/Django, Next.js"
        />
        {fe.techStack && <p className="input-error" style={{ color: "#EF4444", fontSize: "12px", marginTop: "4px" }}>{fe.techStack}</p>}
      </div>

      {/* Describe your project */}
      <div>
        <label className="input-label" htmlFor="cb-projectIdea">Describe your project</label>
        <textarea
          id="cb-projectIdea"
          name="projectIdea"
          className="input-field"
          rows={4}
          required
          maxLength={2000}
          placeholder="What should it do? Who is it for? Any specific features?"
          style={{ resize: "vertical" }}
        />
        {fe.projectIdea && <p className="input-error" style={{ color: "#EF4444", fontSize: "12px", marginTop: "4px" }}>{fe.projectIdea}</p>}
      </div>

      {/* Budget Range */}
      <div>
        <label className="input-label" htmlFor="cb-budgetRange">Budget Range</label>
        <select
          id="cb-budgetRange"
          name="budgetRange"
          className="input-field select-dark"
          required
          defaultValue=""
        >
          <option value="" disabled hidden>Select range</option>
          <option value="₹2,000 - ₹5,000">₹2,000 - ₹5,000</option>
          <option value="₹5,000 - ₹10,000">₹5,000 - ₹10,000</option>
          <option value="₹10,000 - ₹20,000">₹10,000 - ₹20,000</option>
          <option value="₹20,000+">₹20,000+</option>
        </select>
        {fe.budgetRange && <p className="input-error" style={{ color: "#EF4444", fontSize: "12px", marginTop: "4px" }}>{fe.budgetRange}</p>}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={pending}
        className="w-full mt-2 ax-form-submit-btn"
      >
        {pending ? "Submitting Request..." : "Submit Request"}
      </Button>
    </form>
  );
}
