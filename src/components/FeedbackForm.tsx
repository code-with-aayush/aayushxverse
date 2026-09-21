"use client";

import { useState, useTransition } from "react";
import { submitFeedback } from "@/app/actions";
import { Star } from "lucide-react";

interface FeedbackFormProps {
  projects?: { slug: string; name: string }[];
}

export function FeedbackForm({ projects = [] }: FeedbackFormProps) {
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [stars, setStars] = useState(5);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    const form = event.currentTarget;
    const formData = new FormData(form);
    formData.set("stars", String(stars));

    startTransition(async () => {
      const res = await submitFeedback(formData);
      if (res.ok) {
        setSuccess(true);
        form.reset();
        setStars(5);
      } else {
        setError(res.error);
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
        }
      }
    });
  }

  return (
    <div className="ap-feedback-form">
      {success && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "14px 18px",
            borderRadius: "10px",
            background: "var(--ok-bg, rgba(16,185,129,0.08))",
            border: "1px solid rgba(16,185,129,0.2)",
            color: "var(--ok, #10B981)",
            fontSize: "14px",
            fontWeight: 500,
            marginBottom: "20px",
          }}
        >
          <span aria-hidden="true">✓</span>
          Thank you! Your review has been submitted and will be visible after moderation.
        </div>
      )}

      {error && (
        <div
          style={{
            padding: "14px 18px",
            borderRadius: "10px",
            background: "var(--bad-bg, rgba(239,68,68,0.08))",
            border: "1px solid rgba(239,68,68,0.2)",
            color: "var(--bad, #EF4444)",
            fontSize: "14px",
            marginBottom: "20px",
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {/* Honeypot field for bot protection */}
        <div style={{ display: "none" }} aria-hidden="true">
          <label htmlFor="feedback_confirm_email">Leave this field blank</label>
          <input id="feedback_confirm_email" name="confirm_email" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {/* 2-column layout for Name and College / Role on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="input-label" htmlFor="feedback-name">Name</label>
            <input
              id="feedback-name"
              className="input-field"
              name="name"
              type="text"
              required
              maxLength={100}
              placeholder="Your name"
            />
            {fieldErrors.name && <p className="input-error" style={{ color: "#EF4444", fontSize: "12px", marginTop: "4px" }}>{fieldErrors.name}</p>}
          </div>

          <div>
            <label className="input-label" htmlFor="feedback-role">College / Role</label>
            <input
              id="feedback-role"
              className="input-field"
              name="role"
              type="text"
              required
              maxLength={100}
              placeholder="e.g. CS Student, VIT"
            />
            {fieldErrors.role && <p className="input-error" style={{ color: "#EF4444", fontSize: "12px", marginTop: "4px" }}>{fieldErrors.role}</p>}
          </div>
        </div>

        {/* Which project did you use? select element */}
        <div>
          <label className="input-label" htmlFor="feedback-project">Which project did you use?</label>
          <select
            id="feedback-project"
            className="input-field select-dark"
            name="projectSlug"
            required
            defaultValue=""
          >
            <option value="" disabled hidden>Select a project</option>
            {projects.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
          {fieldErrors.projectSlug && <p className="input-error" style={{ color: "#EF4444", fontSize: "12px", marginTop: "4px" }}>{fieldErrors.projectSlug}</p>}
        </div>

        <div>
          <label className="input-label" style={{ marginBottom: "8px" }}>Rating</label>
          <div className="feedback-stars">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={`star-btn ${star <= stars ? "active" : ""}`}
                onClick={() => setStars(star)}
                aria-label={`Rate ${star} star`}
                aria-pressed={star <= stars}
              >
                <Star size={26} strokeWidth={1.5} fill={star <= stars ? "currentColor" : "none"} />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="input-label" htmlFor="feedback-content">Your Review</label>
          <textarea
            id="feedback-content"
            className="input-field"
            name="content"
            rows={4}
            required
            maxLength={2000}
            placeholder="Tell us about your experience..."
            style={{ resize: "vertical", fontFamily: "inherit" }}
          />
          {fieldErrors.content && <p className="input-error" style={{ color: "#EF4444", fontSize: "12px", marginTop: "4px" }}>{fieldErrors.content}</p>}
        </div>

        <button
          type="submit"
          className="ax-button ax-button--primary"
          style={{ width: "100%", marginTop: "8px", justifyContent: "center" }}
          disabled={isPending}
          aria-disabled={isPending}
        >
          {isPending ? "Submitting..." : "Submit Review"}
        </button>
      </form>
    </div>
  );
}
