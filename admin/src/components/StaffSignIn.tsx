"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAdminStore } from "@/components/AdminStoreProvider";
import { EyeIcon } from "@/components/Icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function StaffSignIn() {
  const { signIn, sessionMessage } = useAdminStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !EMAIL_RE.test(email.trim())) {
      setError("Please enter a valid staff email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    const result = await signIn(email, password);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || "Sign-in failed.");
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="staff-signin-title">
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

        {sessionMessage ? (
          <div className="alert alert--warning" role="alert" style={{ marginBottom: 14 }}>
            {sessionMessage}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="field">
            <label htmlFor="staff-email" className="field__label">
              Staff Email
            </label>
            <input
              id="staff-email"
              name="email"
              type="email"
              autoComplete="email"
              className="input"
              placeholder="Enter Email ID"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              required
            />
          </div>

          <div className="field">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8,
              }}
            >
              <label htmlFor="staff-password" className="field__label">
                Password
              </label>
              <Link
                href="/forgot-password"
                style={{
                  fontSize: "0.8125rem",
                  color: "var(--accent)",
                  fontWeight: 600,
                }}
              >
                Forgot password?
              </Link>
            </div>
            <div className="input-with-icon">
              <input
                id="staff-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                className="input"
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                required
              />
              <button
                type="button"
                className="input-icon-btn"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                <EyeIcon off={showPassword} />
              </button>
            </div>
          </div>

          {error ? (
            <div className="alert alert--error" role="alert">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </section>
    </main>
  );
}
