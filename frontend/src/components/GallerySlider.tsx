"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { GalleryImage } from "@/data/gallery";

interface GallerySliderProps {
  images: GalleryImage[];
  heading: string;
  description?: string;
  variant?: "white" | "warm";
  headingAs?: "h2" | "h3";
  showViewAllLink?: boolean;
}

export default function GallerySlider({
  images,
  heading,
  description,
  variant = "white",
  headingAs = "h2",
  showViewAllLink = false,
}: GallerySliderProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const HeadingTag = headingAs;

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const navLightbox = useCallback(
    (dir: number) => {
      setLightboxIndex((prev) =>
        prev === null ? null : (prev + dir + images.length) % images.length
      );
    },
    [images.length]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") navLightbox(-1);
      if (e.key === "ArrowRight") navLightbox(1);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, closeLightbox, navLightbox]);

  return (
    <section
      className={`section${variant === "warm" ? " section--warm" : " section--white"}`}
      aria-label={heading}
    >
      <div className="site-container">
        <div
          className={`section-header${showViewAllLink ? " section-header--split" : ""}`}
          data-aos="fade-down"
        >
          <div>
            <HeadingTag className="section-title">{heading}</HeadingTag>
            {description ? <p className="section-subtitle">{description}</p> : null}
          </div>
          {showViewAllLink ? (
            <Link href="/gallery" className="text-link">
              View full gallery{" "}
              <i className="fas fa-arrow-right" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        <div className="gallery-grid" data-aos="fade-up">
          {images.map((img, i) => (
            <button
              type="button"
              key={img.src}
              className="gallery-card"
              aria-label={`View ${img.alt}`}
              onClick={() => setLightboxIndex(i)}
            >
              <Image
                src={img.src}
                alt={img.alt}
                title={img.alt}
                width={640}
                height={480}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
                loading="eager"
                className="gallery-card__img"
              />
              <span className="gallery-card__overlay" aria-hidden="true">
                <i className="fas fa-search-plus" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {lightboxIndex !== null ? (
        <div
          className="lightbox"
          id="glxLightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Gallery image viewer"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeLightbox();
          }}
        >
          <div className="lightbox__inner">
            <button
              type="button"
              className="lightbox__btn lightbox__btn--close"
              aria-label="Close gallery viewer"
              onClick={closeLightbox}
            >
              <i className="fas fa-times" aria-hidden="true" />
            </button>

            <div className="lightbox__stage">
              <button
                type="button"
                className="lightbox__btn lightbox__btn--prev"
                aria-label="Previous image"
                onClick={() => navLightbox(-1)}
              >
                <i className="fas fa-chevron-left" aria-hidden="true" />
              </button>

              <Image
                className="lightbox__img"
                src={images[lightboxIndex].src}
                alt={images[lightboxIndex].alt}
                width={1200}
                height={900}
                sizes="90vw"
                loading="eager"
              />

              <button
                type="button"
                className="lightbox__btn lightbox__btn--next"
                aria-label="Next image"
                onClick={() => navLightbox(1)}
              >
                <i className="fas fa-chevron-right" aria-hidden="true" />
              </button>
            </div>

            <div className="lightbox__caption">
              <span>{images[lightboxIndex].alt}</span>
              <span className="lightbox__counter">
                {lightboxIndex + 1} / {images.length}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
