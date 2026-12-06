"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { HeroSlide } from "@/data/rooms";

interface HeroSliderProps {
  slides: HeroSlide[];
  showOverlay?: boolean;
}

const AUTOPLAY_DELAY = 5500;

export default function HeroSlider({
  slides,
  showOverlay = false,
}: HeroSliderProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(0);

  const slideCount = slides.length;

  const showNextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const showPrevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  useEffect(() => {
    if (slideCount <= 1 || paused) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const timer = window.setInterval(showNextSlide, AUTOPLAY_DELAY);
    return () => window.clearInterval(timer);
  }, [slideCount, paused, currentSlide, showNextSlide]);

  const activeSlide = slides[currentSlide] || slides[0];

  const sliderElement = (
    <div
      className={`hero-slider${showOverlay ? " hero-slider--home" : " hero-slider--room"}`}
      aria-roledescription="carousel"
      aria-label="Hotel Ramodhya photo showcase"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          showPrevSlide();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          showNextSlide();
        }
      }}
    >
      <div
        className="hero-slider__track"
        style={{ transform: `translate3d(-${currentSlide * 100}%, 0, 0)` }}
        onTouchStart={(e) => {
          touchStartX.current = e.changedTouches[0].screenX;
        }}
        onTouchEnd={(e) => {
          const diff = touchStartX.current - e.changedTouches[0].screenX;
          if (Math.abs(diff) > 45) {
            if (diff > 0) showNextSlide();
            else showPrevSlide();
          }
        }}
      >
        {slides.map((slide, idx) => (
          <div className="hero-slider__slide" key={slide.src}>
            <Image
              src={slide.src}
              alt={slide.alt}
              width={1920}
              height={1080}
              sizes={showOverlay ? "(max-width: 1024px) 100vw, 90vw" : "100vw"}
              priority={idx === 0}
              loading="eager"
              className="hero-slider__img"
            />
          </div>
        ))}
      </div>

      {slideCount > 1 ? (
        <>
          <div className="hero-slider__dots" aria-label="Slide pagination">
            {slides.map((slide, idx) => (
              <button
                type="button"
                key={slide.src}
                className={`hero-slider__dot${idx === currentSlide ? " is-active" : ""}`}
                aria-label={`Show photo ${idx + 1}`}
                aria-current={idx === currentSlide ? "true" : undefined}
                onClick={() => setCurrentSlide(idx)}
              />
            ))}
          </div>

          <div className="hero-slider__controls">
            <button
              type="button"
              className="hero-slider__arrow"
              aria-label="Previous photo"
              onClick={showPrevSlide}
            >
              <i className="fas fa-chevron-left" aria-hidden="true" />
            </button>
            <span className="hero-slider__counter" aria-live="polite">
              {String(currentSlide + 1).padStart(2, "0")} /{" "}
              {String(slideCount).padStart(2, "0")}
            </span>
            <button
              type="button"
              className="hero-slider__arrow"
              aria-label="Next photo"
              onClick={showNextSlide}
            >
              <i className="fas fa-chevron-right" aria-hidden="true" />
            </button>
          </div>
        </>
      ) : null}
    </div>
  );

  if (!showOverlay) {
    return sliderElement;
  }

  return (
    <section className="hero-editorial" aria-label="Welcome to Hotel Ramodhya">
      <div className="site-container">
        <div className="hero-editorial__header">
          <div className="hero-editorial__copy">
            <h1 className="hero-editorial__title">
              {activeSlide?.title || "Comfortable Stays on Ram Path, Ayodhya"}
            </h1>
            <p className="hero-editorial__desc">
              {activeSlide?.subtitle ||
                "Clean, air-conditioned rooms on Ram Path with easy access to Shri Ram Mandir and Ayodhya Dham."}
            </p>
          </div>

          <div className="hero-editorial__actions">
            <a href="#check-availability" className="btn btn-primary">
              Check availability
            </a>
            <Link href="/rooms" className="text-link">
              Explore rooms{" "}
              <i className="fas fa-arrow-right" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="hero-editorial__media">{sliderElement}</div>
      </div>
    </section>
  );
}
