"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { PublicSiteSettings } from "@/lib/public-api";

const ABOUT_PHOTOS = [
  {
    src: "/images/uploads/827/5761hotel_ramodhya_2_.webp",
    alt: "Hotel Ramodhya building facade on Ram Path, Ayodhya",
    label: "Exterior",
  },
  {
    src: "/images/uploads/827/5035premium_deluxe_room_2_.webp",
    alt: "Clean air-conditioned guest room at Hotel Ramodhya",
    label: "Guest Room",
  },
  {
    src: "/images/uploads/s_4931/hotel_ramodhya_1__4126.webp",
    alt: "Reception lobby at Hotel Ramodhya",
    label: "Reception",
  },
];

export default function HomeAboutShowcase({
  settings,
}: {
  settings: PublicSiteSettings;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activePhoto = ABOUT_PHOTOS[selectedIndex] || ABOUT_PHOTOS[0];

  return (
    <section
      className="section section--warm"
      aria-label="About Hotel Ramodhya"
    >
      <div className="site-container intro-grid">
        <div className="about-gallery" data-aos="fade-right">
          <div className="about-gallery__main">
            <Image
              src={activePhoto.src}
              alt={activePhoto.alt}
              width={720}
              height={450}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="about-gallery__main-img"
            />
          </div>

          <div className="about-gallery__thumbs" role="group" aria-label="Property preview photos">
            {ABOUT_PHOTOS.map((photo, idx) => (
              <button
                key={photo.src}
                type="button"
                className={`about-gallery__thumb${idx === selectedIndex ? " is-active" : ""}`}
                onClick={() => setSelectedIndex(idx)}
                aria-pressed={idx === selectedIndex}
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={240}
                  height={180}
                  sizes="(max-width: 640px) 33vw, 180px"
                  className="about-gallery__thumb-img"
                />
                <span className="about-gallery__thumb-label">{photo.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="intro-copy" data-aos="fade-left">
          <h2 className="section-title">
            Warm hospitality on Ram Path, Ayodhya
          </h2>
          <div className="section-rule" />
          <p>
            Located at {settings.address}, {settings.name} offers peaceful,
            air-conditioned rooms within easy reach of Shri Ram Mandir and
            Ayodhya&apos;s transit hubs.
          </p>
          <p>
            Our 24/7 front desk supports pilgrims, families, and business
            travelers with smooth check-in, clean rooms, and practical everyday
            comforts.
          </p>

          <div className="intro-facts">
            <div className="intro-fact">
              <span className="intro-fact__label">Location</span>
              <span className="intro-fact__value">{settings.shortAddress}</span>
            </div>
            <div className="intro-fact">
              <span className="intro-fact__label">Check-in &amp; Out</span>
              <span className="intro-fact__value">
                {settings.checkInTime} / {settings.checkOutTime}
              </span>
            </div>
            <div className="intro-fact">
              <span className="intro-fact__label">Front Desk</span>
              <span className="intro-fact__value">24/7 Reception &amp; travel help</span>
            </div>
            <div className="intro-fact">
              <span className="intro-fact__label">Premises</span>
              <span className="intro-fact__value">Lift access &amp; CCTV secured</span>
            </div>
          </div>

          <Link href="/about" className="btn btn-primary">
            About Hotel Ramodhya
          </Link>
        </div>
      </div>
    </section>
  );
}
