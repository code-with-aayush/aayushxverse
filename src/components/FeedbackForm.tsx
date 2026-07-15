"use client";

import { useState, useTransition } from "react";
import { submitFeedback } from "@/app/actions";
import { Star } from "lucide-react";
import { Button } from "./ui/Button";

export function FeedbackForm() {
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
    <div className="form-card" style={{ maxWidth: "600px", margin: "40px auto 0" }}>
      <h3 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "6px", textAlign: "center", color: "var(--text)", fontFamily: "var(--display)", letterSpacing: "-0.01em" }}>
        Share Your Experience
      </h3>
      <p style={{ color: "var(--text-soft)", fontSize: "14px", marginBottom: "24px", textAlign: "center", lineHeight: 1.55 }}>
        Your review helps future students decide with confidence. We&apos;ll publish it after a quick review.
      </p>

      {success && (
        <div className="alert alert-info" style={{ marginBottom: "20px" }}>
          Thank you! Your testimonial has been submitted for moderation.
        </div>
      )}

      {error && <div className="alert alert-error" style={{ marginBottom: "20px" }}>{error}</div>}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {/* Honeypot field for bot protection */}
        <div style={{ display: "none" }} aria-hidden="true">
          <label htmlFor="feedback_confirm_email">Leave this field blank</label>
          <input id="feedback_confirm_email" name="confirm_email" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div>
          <label className="input-label" htmlFor="feedback-name">Your name</label>
          <input
            id="feedback-name"
            className="input-field"
            name="name"
            type="text"
            required
            maxLength={100}
            placeholder="e.g. Aman Gupta"
          />
          {fieldErrors.name && <p className="input-error" style={{ color: "#EF4444", fontSize: "12px", marginTop: "4px" }}>{fieldErrors.name}</p>}
        </div>

        <div>
          <label className="input-label" htmlFor="feedback-role">Role / College info</label>
          <input
            id="feedback-role"
            className="input-field"
            name="role"
            type="text"
            required
            maxLength={100}
            placeholder="e.g. Placed at TCS · VIT BTech"
          />
          {fieldErrors.role && <p className="input-error" style={{ color: "#EF4444", fontSize: "12px", marginTop: "4px" }}>{fieldErrors.role}</p>}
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
          <label className="input-label" htmlFor="feedback-content">Review / Message</label>
          <textarea
            id="feedback-content"
            className="input-field"
            name="content"
            rows={4}
            required
            maxLength={2000}
            placeholder="How was the project walkthrough? Was it easy to defend in your viva?..."
            style={{ resize: "vertical", fontFamily: "inherit" }}
          />
          {fieldErrors.content && <p className="input-error" style={{ color: "#EF4444", fontSize: "12px", marginTop: "4px" }}>{fieldErrors.content}</p>}
        </div>

        <Button type="submit" variant="primary" style={{ width: "100%", marginTop: "8px" }} disabled={isPending}>
          {isPending ? "Submitting..." : "Submit Testimonial"}
        </Button>
      </form>
    </div>
  );
}
