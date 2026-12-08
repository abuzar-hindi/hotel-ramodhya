"use client";

import { useState, type FormEvent } from "react";
import { useAdminStore } from "@/components/AdminStoreProvider";
import { EyeIcon } from "@/components/Icons";
import { adminApi, setCsrfToken } from "@/lib/api-client";

export default function SecurityPage() {
  const { user } = useAdminStore();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!currentPassword) {
      setError("Please enter your current password.");
      return;
    }
    if (
      newPassword.length < 10 ||
      !/[a-zA-Z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      setError(
        "New password must be at least 10 characters and include at least one letter and one number."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminApi.changePassword(
        currentPassword,
        newPassword,
        confirmPassword
      );
      setCsrfToken(res.csrfToken);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess(
        res.message ||
        "Password updated. Other active sessions have been signed out."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update password."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Account &amp; Security</h1>
          <p className="page-head__meta">
            Signed in as {user?.name} ({user?.email})
          </p>
        </div>
      </div>

      <section
        className="panel"
        style={{ maxWidth: 560 }}
        aria-labelledby="change-password-heading"
      >
        <div className="panel__head">
          <div>
            <h2 id="change-password-heading" className="panel__title">
              Change Admin Password
            </h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="panel__body auth-form" noValidate>
          <div className="field">
            <label htmlFor="sec-current-pw" className="field__label">
              Current Password *
            </label>
            <div className="input-with-icon">
              <input
                id="sec-current-pw"
                type={showCurrent ? "text" : "password"}
                autoComplete="current-password"
                className="input"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="input-icon-btn"
                aria-label={
                  showCurrent ? "Hide current password" : "Show current password"
                }
                onClick={() => setShowCurrent((v) => !v)}
              >
                <EyeIcon off={showCurrent} />
              </button>
            </div>
          </div>

          <div className="field">
            <label htmlFor="sec-new-pw" className="field__label">
              New Password *
            </label>
            <div className="input-with-icon">
              <input
                id="sec-new-pw"
                type={showNew ? "text" : "password"}
                autoComplete="new-password"
                className="input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="input-icon-btn"
                aria-label={showNew ? "Hide new password" : "Show new password"}
                onClick={() => setShowNew((v) => !v)}
              >
                <EyeIcon off={showNew} />
              </button>
            </div>
            <span className="field__hint">
              Minimum 10 characters with at least one letter and one number.
            </span>
          </div>

          <div className="field">
            <label htmlFor="sec-confirm-pw" className="field__label">
              Confirm New Password *
            </label>
            <input
              id="sec-confirm-pw"
              type={showNew ? "text" : "password"}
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

          <div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? "Updating Password..." : "Update Password"}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
