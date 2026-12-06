"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { adminApi } from "@/lib/api-client";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!email.trim() || !EMAIL_RE.test(email.trim())) {
      setError("Please enter a valid staff email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminApi.forgotPassword(email.trim());
      setMessage(res.message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to request a password reset right now."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="forgot-pw-title">
        <div className="auth-brand">
          <Image
            src="/images/uploads/s_4931/ramodhya-logo-1.webp"
            alt="Hotel Ramodhya Logo"
            width={48}
            height={48}
            priority
            className="auth-brand__logo"
          />
          <div>
            <div className="auth-brand__title">Hotel Ramodhya</div>
          </div>
        </div>

        <h1 id="forgot-pw-title" className="auth-heading">
          Reset Admin Password
        </h1>
        <p className="auth-subtext">
          Enter your staff email address. If an admin account exists, we will
          send a short-lived reset link.
        </p>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="field">
            <label htmlFor="fp-email" className="field__label">
              Staff Email
            </label>
            <input
              id="fp-email"
              type="email"
              autoComplete="email"
              className="input"
              placeholder="admin@ramodhya.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {error ? (
            <div className="alert alert--error" role="alert">
              {error}
            </div>
          ) : null}

          {message ? (
            <div className="alert alert--success" role="status">
              {message}
            </div>
          ) : null}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? "Sending Reset Link..." : "Send Reset Link"}
          </button>

          <Link
            href="/"
            className="btn btn-outline"
            style={{ textAlign: "center" }}
          >
            Back to Sign In
          </Link>
        </form>
      </section>
    </main>
  );
}
