"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { AmenityItem } from "@/data/amenities";
import {
  getAttractionDirectionsUrl,
  type AttractionItem,
} from "@/data/attractions";
import { fetchPublicAmenities } from "@/lib/public-api";
import AmenityIcon from "@/components/AmenityIcon";

export default function HomeHighlightsSection({
  amenities,
  amenitiesOk,
  amenitiesError,
  attractions,
  hotelOrigin,
}: {
  amenities: AmenityItem[];
  amenitiesOk: boolean;
  amenitiesError?: string;
  attractions: AttractionItem[];
  hotelOrigin?: string;
}) {
  const [items, setItems] = useState<AmenityItem[]>(amenities);
  const [isOk, setIsOk] = useState(amenitiesOk);
  const [errorMessage, setErrorMessage] = useState(amenitiesError);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    setItems(amenities);
    setIsOk(amenitiesOk);
    setErrorMessage(amenitiesError);
  }, [amenities, amenitiesOk, amenitiesError]);

  async function handleRetry() {
    if (retrying) return;
    setRetrying(true);
    try {
      const result = await fetchPublicAmenities();
      setIsOk(result.ok);
      if (result.ok) setItems(result.homeAmenities);
      setErrorMessage(result.error);
    } finally {
      setRetrying(false);
    }
  }

  return (
    <section
      className="section section--white"
      aria-label="Facilities and nearby attractions"
    >
      <div className="site-container">
        <div className="section-header section-header--center" data-aos="fade-down">
          <h2 className="section-title">
            Essential Comforts &amp; Sacred Surroundings
          </h2>
          <div className="section-rule" />
          <p className="section-subtitle">
            Practical everyday facilities paired with direct road access from
            Ram Path to Ayodhya&apos;s revered temples and transit hubs.
          </p>
        </div>

        <div className="highlights-grid">
          <article className="highlight-card" data-aos="fade-up">
            <div className="highlight-card__media">
              <Image
                src="/images/uploads/s_4931/hotel_ramodhya_1__4126.webp"
                alt="Hotel Ramodhya reception lobby and lounge"
                width={640}
                height={360}
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="highlight-card__img"
              />
            </div>

            <div className="highlight-card__body">
              <h3 className="highlight-card__title">Hotel Facilities</h3>

              {!isOk ? (
                <div
                  role="status"
                  style={{
                    backgroundColor: "#fff8eb",
                    border: "1px solid #e6c891",
                    borderRadius: "6px",
                    padding: "16px",
                    marginBottom: "16px",
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 10px",
                      fontSize: "0.92rem",
                      color: "#6b4f3a",
                    }}
                  >
                    {errorMessage || "Unable to load hotel facilities right now."}
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleRetry}
                    disabled={retrying}
                  >
                    {retrying ? "Retrying..." : "Retry"}
                  </button>
                </div>
              ) : null}

              {items.length === 0 && isOk ? (
                <p
                  style={{
                    margin: "0 0 16px",
                    fontSize: "0.92rem",
                    color: "#6b5444",
                  }}
                >
                  Hotel facilities are being updated. Please check back shortly.
                </p>
              ) : items.length > 0 ? (
                <div className="highlight-amenities">
                  {items.slice(0, 6).map((amenity) => (
                    <div
                      className="highlight-amenity"
                      key={amenity.id || amenity.name}
                    >
                      <AmenityIcon icon={amenity.icon} size={24} />
                      <span>{amenity.name}</span>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="highlight-card__foot">
                <Link href="/amenities" className="text-link">
                  Explore all amenities{" "}
                  <i className="fas fa-arrow-right" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>

          <article className="highlight-card" data-aos="fade-up">
            <div className="highlight-card__media">
              <Image
                src="/images/uploads/s_4931/801.jpg"
                alt="Shri Ram Mandir in Ayodhya"
                width={640}
                height={360}
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="highlight-card__img"
              />
            </div>

            <div className="highlight-card__body">
              <h3 className="highlight-card__title">Nearby Ayodhya Landmarks</h3>

              <ul className="highlight-landmarks">
                {attractions.slice(0, 4).map((item) => {
                  const hasDistance =
                    typeof item.roadDistanceKm === "number" &&
                    Number.isFinite(item.roadDistanceKm) &&
                    item.roadDistanceKm > 0;
                  return (
                    <li key={item.id || item.title}>
                      <a
                        href={getAttractionDirectionsUrl(item, hotelOrigin)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="highlight-landmark"
                        aria-label={`Get directions to ${item.title} on Google Maps`}
                      >
                        <span>
                          <span className="highlight-landmark__name">
                            {item.title}
                          </span>
                          <span className="highlight-landmark__sub">
                            {item.subtitle}
                            {hasDistance
                              ? ` · Approx. ${item.roadDistanceKm} km`
                              : ""}
                          </span>
                        </span>
                        <span className="highlight-landmark__map">
                          Directions{" "}
                          <i className="fas fa-arrow-right" aria-hidden="true" />
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>

              <div className="highlight-card__foot">
                <Link href="/attractions" className="text-link">
                  View all Ayodhya attractions{" "}
                  <i className="fas fa-arrow-right" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
