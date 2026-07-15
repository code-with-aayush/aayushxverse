"use client";

import { useActionState, useState } from "react";
import { submitCustomRequest, type CustomRequestResult } from "./actions";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/Button";

const initial: CustomRequestResult = { ok: false, error: "" } as CustomRequestResult;

export function CustomBuildForm() {
  const [state, formAction, pending] = useActionState<CustomRequestResult, FormData>(
    async (_prev, fd) => submitCustomRequest(fd),
    initial
  );
  const [ideaLength, setIdeaLength] = useState(0);
  const [reqLength, setReqLength] = useState(0);

  if (state.ok) {
    return (
      <div className="form-card form-card--light form-card--success">
        <div className="form-card__check" aria-hidden="true">✓</div>
        <h2 className="form-card__success-title">Custom request submitted</h2>
        <p className="form-card__success-desc">
          I will review your project requirements and reach out with a custom quote within a few hours.
        </p>
      </div>
    );
  }

  const fe = (state as { fieldErrors?: Record<string, string> }).fieldErrors ?? {};
  const errorMsg = state.ok ? "" : state.error;

  return (
    <form action={formAction} className="form-card form-card--light" noValidate>
      {errorMsg && <div className="form-card__alert">{errorMsg}</div>}

      {/* Honeypot field for bot protection */}
      <div style={{ display: "none" }} aria-hidden="true">
        <label htmlFor="confirm_email">Leave this field blank</label>
        <input id="confirm_email" name="confirm_email" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <fieldset className="form-group">
        <legend className="form-group__legend">About you</legend>
        <div className="form-group__grid">
          <div className="form-field">
            <label className="form-label" htmlFor="cb-name">Your Name</label>
            <input id="cb-name" name="name" className="form-input" type="text" required maxLength={100} placeholder="e.g. Rahul Kumar" />
            {fe.name && <p className="form-error">{fe.name}</p>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="cb-email">Your Email ID</label>
            <input id="cb-email" name="email" className="form-input" type="email" required maxLength={254} placeholder="e.g. rahul@example.com" />
            {fe.email && <p className="form-error">{fe.email}</p>}
          </div>
        </div>
      </fieldset>

      <fieldset className="form-group">
        <legend className="form-group__legend">Your project</legend>

        <div className="form-field">
          <label className="form-label" htmlFor="cb-project">Project name</label>
          <input id="cb-project" name="project" className="form-input" type="text" required maxLength={100} placeholder="e.g. Mandi Price Tracker / Patient Registry" />
          <p className="form-help">A short title I can use to refer to your project.</p>
          {fe.project && <p className="form-error">{fe.project}</p>}
        </div>

        <div className="form-group__grid">
          <div className="form-field">
            <label className="form-label" htmlFor="cb-domain">Project domain</label>
            <input id="cb-domain" name="domain" className="form-input" type="text" required maxLength={100} placeholder="e.g. Web App / ML / Mobile App" />
            {fe.domain && <p className="form-error">{fe.domain}</p>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="cb-builtBefore">Your experience</label>
            <div className="form-select-wrap">
              <select id="cb-builtBefore" name="builtBefore" className="form-input form-select" required defaultValue="">
                <option value="" disabled>Select your level</option>
                <option value="No, this is my first project">No, this is my first project</option>
                <option value="Yes, I have basic experience">Yes, I have basic experience</option>
                <option value="Yes, I am experienced">Yes, I am experienced</option>
              </select>
              <ChevronDown className="form-select__chevron" size={18} strokeWidth={1.8} aria-hidden="true" />
            </div>
            {fe.builtBefore && <p className="form-error">{fe.builtBefore}</p>}
          </div>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="cb-projectIdea">What is the project idea / core features?</label>
          <textarea
            id="cb-projectIdea"
            name="projectIdea"
            className="form-input form-textarea"
            rows={4}
            required
            maxLength={2000}
            placeholder="Explain what the project should do, what roles are there (e.g. admin, buyer, seller), any key screens, and the data you want to track."
            onChange={(e) => setIdeaLength(e.currentTarget.value.length)}
            style={{ resize: "vertical" }}
          />
          <div className="form-meta">
            <p className="form-help">Tip: 2-3 sentences on the core idea is enough — we will refine the rest together.</p>
            <span className="form-counter">{ideaLength}/2000</span>
          </div>
          {fe.projectIdea && <p className="form-error">{fe.projectIdea}</p>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="cb-requirements">Any other requirements? <span className="form-label__opt">Optional</span></label>
          <textarea
            id="cb-requirements"
            name="requirements"
            className="form-input form-textarea"
            rows={3}
            maxLength={2000}
            placeholder="Add any special constraints, technology preferences (e.g. MongoDB/Supabase), or college rules..."
            onChange={(e) => setReqLength(e.currentTarget.value.length)}
            style={{ resize: "vertical" }}
          />
          <div className="form-meta">
            <p className="form-help">&nbsp;</p>
            <span className="form-counter">{reqLength}/2000</span>
          </div>
          {fe.requirements && <p className="form-error">{fe.requirements}</p>}
        </div>
      </fieldset>

      <fieldset className="form-group">
        <legend className="form-group__legend">Timeline</legend>
        <div className="form-field">
          <label className="form-label" htmlFor="cb-deadline">When do you need the project?</label>
          <input id="cb-deadline" name="deadline" className="form-input" type="text" required maxLength={100} placeholder="e.g. End of this month / 15th August" />
          <p className="form-help">A rough deadline is fine — I&apos;ll confirm what&apos;s realistic after I review the scope.</p>
          {fe.deadline && <p className="form-error">{fe.deadline}</p>}
        </div>
      </fieldset>

      <Button type="submit" disabled={pending} className="form-submit" style={{ width: "100%" }}>
        {pending ? "Submitting Custom Request..." : "Submit Custom Build Request"}
      </Button>
    </form>
  );
}
