"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { FOOTER_QUICK_LINKS, MAIN_NAV_LINKS, SITE_CONFIG } from "@/data/site";
import type { PublicSiteSettings } from "@/lib/public-api";

export default function SiteHeader({
  settings,
}: {
  settings?: PublicSiteSettings;
}) {
  const email = settings?.email || SITE_CONFIG.email;
  const phonePrimary = settings?.phonePrimary || SITE_CONFIG.phonePrimary;
  const hotelName = settings?.name || SITE_CONFIG.name;
  const locality = settings?.locality || SITE_CONFIG.locality;
  const logo = settings?.logo || SITE_CONFIG.logo;
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  useEffect(() => {
    if (!menuOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, closeMenu]);

  const checkAvailabilityHref =
    pathname === "/" || pathname === "/rooms"
      ? "#check-availability"
      : "/#check-availability";

  return (
    <header className="site-header">
      <div className="site-container site-header__inner">
        <Link
          href="/"
          className="site-brand"
          aria-label="Hotel Ramodhya Homepage"
        >
          <Image
            src={logo}
            alt={`${hotelName} Logo`}
            width={44}
            height={44}
            priority
            className="site-brand__logo"
          />
          <span className="site-brand__text">
            <span className="site-brand__name">{hotelName}</span>
            <span className="site-brand__loc">{locality}</span>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          <ul className="nav-menu">
            {MAIN_NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`nav-link${isActive ? " is-active" : ""}`}
                    title={item.title}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="site-header__actions">
          <Link
            href={checkAvailabilityHref}
            className="btn btn-primary site-header__cta"
          >
            Check availability
          </Link>

          <button
            type="button"
            className="nav-toggle"
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-drawer"
            onClick={() => setMenuOpen(true)}
          >
            <i className="fas fa-bars" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className={`drawer-overlay${menuOpen ? " is-open" : ""}`}
        onClick={closeMenu}
        aria-hidden="true"
      />

      <div
        id="mobile-navigation-drawer"
        className={`mobile-drawer${menuOpen ? " is-open" : ""}`}
        role="dialog"
        aria-modal={menuOpen}
        aria-label="Mobile navigation menu"
      >
        <div className="mobile-drawer__head">
          <span className="mobile-drawer__title">{hotelName}</span>
          <button
            type="button"
            className="mobile-drawer__close"
            aria-label="Close navigation menu"
            onClick={closeMenu}
          >
            <i className="fas fa-times" aria-hidden="true" />
          </button>
        </div>

        <nav className="mobile-drawer__links" aria-label="Mobile navigation">
          {FOOTER_QUICK_LINKS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`mobile-drawer__link${isActive ? " is-active" : ""}`}
                onClick={closeMenu}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mobile-drawer__foot">
          <Link
            href={checkAvailabilityHref}
            className="btn btn-primary mobile-drawer__cta"
            onClick={closeMenu}
          >
            Check availability
          </Link>
          <p className="mobile-drawer__meta">
            <a href={`tel:${phonePrimary}`}>{phonePrimary}</a>
            {" · "}
            <a href={`mailto:${email}`}>{email}</a>
          </p>
        </div>
      </div>
    </header>
  );
}
