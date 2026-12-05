"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function AOSInitializer() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-aos]")
    );

    if (elements.length === 0) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      root.classList.remove("aos-enabled");
      elements.forEach((el) => {
        el.classList.add("aos-init", "aos-animate");
      });
      return;
    }

    root.classList.add("aos-enabled");

    const revealIfInOrAboveViewport = (el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.96) {
        el.classList.add("aos-animate");
      }
    };

    elements.forEach((el) => {
      el.classList.add("aos-init");
      el.classList.remove("aos-animate");
      revealIfInOrAboveViewport(el);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("aos-animate");
            observer.unobserve(entry.target);
          }
        }
      },
      {
        rootMargin: "0px 0px -40px 0px",
        threshold: 0.06,
      }
    );

    elements.forEach((el) => {
      if (!el.classList.contains("aos-animate")) {
        observer.observe(el);
      }
    });

    const handleScrollSweep = () => {
      elements.forEach((el) => {
        if (!el.classList.contains("aos-animate")) {
          revealIfInOrAboveViewport(el);
        }
      });
    };

    window.addEventListener("scroll", handleScrollSweep, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScrollSweep);
    };
  }, [pathname]);

  return null;
}
