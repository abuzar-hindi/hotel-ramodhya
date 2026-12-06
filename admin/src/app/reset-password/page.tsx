"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { EyeIcon } from "@/components/Icons";
import { adminApi } from "@/lib/api-client";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!token || token.length < 16) {
      setError("Missing or invalid password reset token.");
      return;
    }
    if (
      newPassword.length < 10 ||
      !/[a-zA-Z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      setError(
        "Password must be at least 10 characters and include at least one letter and one number."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminApi.resetPassword(token, newPassword);
      setSuccess(res.message);
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not reset password."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="reset-pw-title">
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

        <h1 id="reset-pw-title" className="auth-heading">
          Choose a New Password
        </h1>
        <p className="auth-subtext">
          Set a new password for your admin account. All active sessions will be
          signed out.
        </p>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="field">
            <label htmlFor="rp-password" className="field__label">
              New Password
            </label>
            <div className="input-with-icon">
              <input
                id="rp-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                className="input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="input-icon-btn"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((v) => !v)}
              >
                <EyeIcon off={showPassword} />
              </button>
            </div>
            <span className="field__hint">
              Minimum 10 characters with at least one letter and one number.
            </span>
          </div>

          <div className="field">
            <label htmlFor="rp-confirm" className="field__label">
              Confirm Password
            </label>
            <input
              id="rp-confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className="input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          {error ? (
            <div className="alert alert--error" role="alert">
              {error}
            </div>
          ) : null}

          {success ? (
            <div className="alert alert--success" role="status">
              {success}
            </div>
          ) : null}

          {!success ? (
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? "Resetting Password..." : "Reset Password"}
            </button>
          ) : null}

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

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="auth-page">
          <div className="auth-card">Loading reset form...</div>
        </main>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
