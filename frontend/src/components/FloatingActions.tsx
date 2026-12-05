"use client";

import { useEffect, useState } from "react";
import { SITE_CONFIG } from "@/data/site";

export default function FloatingActions({
  whatsappUrl = SITE_CONFIG.whatsappUrl,
  hotelName = SITE_CONFIG.name,
}: {
  whatsappUrl?: string;
  hotelName?: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 520);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  return (
    <div className="floating-actions" aria-label="Quick actions">
      <button
        type="button"
        className={`floating-btn floating-btn--top${visible ? " is-visible" : ""}`}
        id="scrollTopBtn"
        aria-label="Scroll to top"
        title="Scroll to top"
        onClick={scrollToTop}
      >
        <i className="fas fa-arrow-up" aria-hidden="true" />
      </button>

      <a
        href={whatsappUrl}
        title={`Chat with ${hotelName} on WhatsApp`}
        aria-label={`Chat with ${hotelName} on WhatsApp`}
        className={`floating-btn floating-btn--wa${visible ? " is-visible" : ""}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <i className="fab fa-whatsapp" aria-hidden="true" />
      </a>
    </div>
  );
}
