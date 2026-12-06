"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAdminStore } from "@/components/AdminStoreProvider";
import StaffSignIn from "@/components/StaffSignIn";
import { CloseIcon, MenuIcon } from "@/components/Icons";

interface NavLinkItem {
  href: string;
  label: string;
  matchExact?: boolean;
}

const NAV_ITEMS: NavLinkItem[] = [
  { href: "/", label: "Dashboard", matchExact: true },
  { href: "/bookings", label: "Bookings" },
  { href: "/availability", label: "Availability" },
  { href: "/enquiries", label: "Enquiries" },
  { href: "/rooms", label: "Rooms" },
  { href: "/amenities", label: "Amenities" },
  { href: "/attractions", label: "Attractions" },
  { href: "/settings", label: "Website Settings" },
  { href: "/security", label: "Account & Security" },
];

const PUBLIC_AUTH_ROUTES = new Set(["/forgot-password", "/reset-password"]);

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const {
    user,
    authChecking,
    newEnquiryCount,
    socketStatus,
    toast,
    signOut,
    dismissToast,
  } = useAdminStore();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  useEffect(() => {
    closeDrawer();
  }, [pathname, closeDrawer]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, closeDrawer]);

  if (PUBLIC_AUTH_ROUTES.has(pathname)) {
    return <>{children}</>;
  }

  if (authChecking) {
    return (
      <main className="auth-page">
        <div className="auth-card" role="status" aria-live="polite">
          <p className="auth-subtext" style={{ marginBottom: 0 }}>
            Checking staff session...
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return <StaffSignIn />;
  }

  const socketLabel =
    socketStatus === "connected"
      ? "Live updates on"
      : socketStatus === "connecting"
        ? "Connecting..."
        : "Reconnecting";

  const socketBadgeClass =
    socketStatus === "connected"
      ? "badge--confirmed"
      : socketStatus === "connecting"
        ? "badge--new"
        : "badge--cancelled";

  const renderNavLinks = (onSelect?: () => void) => (
    <nav className="sidebar-nav" aria-label="Admin sections">
      {NAV_ITEMS.map((item) => {
        const isActive = item.matchExact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`sidebar-link${isActive ? " is-active" : ""}`}
            aria-current={isActive ? "page" : undefined}
            onClick={onSelect}
          >
            <span>{item.label}</span>
            {item.href === "/enquiries" && newEnquiryCount > 0 ? (
              <span
                className="sidebar-link__count"
                aria-label={`${newEnquiryCount} new enquiries`}
              >
                {newEnquiryCount}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar" aria-label="Staff navigation sidebar">
        <div className="sidebar-brand">
          <Image
            src="/images/uploads/s_4931/ramodhya-logo-1.webp"
            alt="Hotel Ramodhya Logo"
            width={40}
            height={40}
            priority
            className="sidebar-brand__logo"
          />
          <div>
            <div className="sidebar-brand__name">Hotel Ramodhya</div>
          </div>
        </div>

        {renderNavLinks()}

        <div className="sidebar-footer">
          <div>
            <div className="sidebar-user">{user.name}</div>
            <div className="sidebar-user__sub">
              {user.role} · {user.email}
            </div>
          </div>
          <div className="sidebar-footer__actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => void signOut()}
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="mobile-topbar">
          <div className="mobile-topbar__left">
            <button
              type="button"
              className="menu-toggle-btn"
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="admin-mobile-drawer"
              onClick={() => setDrawerOpen(true)}
            >
              <MenuIcon />
            </button>
            <Link href="/" className="mobile-topbar__brand">
              <Image
                src="/images/uploads/s_4931/ramodhya-logo-1.webp"
                alt="Hotel Ramodhya Logo"
                width={32}
                height={32}
                priority
                className="mobile-topbar__logo"
              />
              <span className="mobile-topbar__title">Hotel Ramodhya Admin</span>
            </Link>
          </div>
        </header>

        <main className="admin-content">
          {toast ? (
            <div className="live-toast" role="status" aria-live="polite">
              <div>
                <strong>{toast.title}:</strong> {toast.message}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                {toast.href ? (
                  <Link
                    href={toast.href}
                    className="btn btn-primary btn-sm"
                    onClick={dismissToast}
                  >
                    Open Enquiry
                  </Link>
                ) : null}
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={dismissToast}
                >
                  Dismiss
                </button>
              </div>
            </div>
          ) : null}

          {children}
        </main>
      </div>

      {drawerOpen ? (
        <>
          <div
            className="drawer-backdrop"
            onClick={closeDrawer}
            aria-hidden="true"
          />
          <div
            id="admin-mobile-drawer"
            className="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation menu"
          >
            <div className="mobile-drawer__head">
              <div className="mobile-topbar__brand">
                <Image
                  src="/images/uploads/s_4931/ramodhya-logo-1.webp"
                  alt="Hotel Ramodhya Logo"
                  width={32}
                  height={32}
                  className="mobile-topbar__logo"
                />
                <span className="mobile-topbar__title">Hotel Ramodhya</span>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close navigation menu"
                onClick={closeDrawer}
              >
                <CloseIcon />
              </button>
            </div>

            {renderNavLinks(closeDrawer)}

            <div className="sidebar-footer">
              <div>
                <div className="sidebar-user">{user.name}</div>
                <div className="sidebar-user__sub">
                  {user.role} · {user.email}
                </div>
              </div>
              <div className="sidebar-footer__actions">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    closeDrawer();
                    void signOut();
                  }}
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
