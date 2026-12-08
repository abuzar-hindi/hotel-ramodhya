"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { AmenityCategoryGroup } from "@/data/amenities";
import { fetchPublicAmenities } from "@/lib/public-api";
import AmenityIcon from "@/components/AmenityIcon";

interface AmenitiesSectionProps {
  categories: AmenityCategoryGroup[];
  ok: boolean;
  error?: string;
  heading: string;
  description?: string;
  variant?: "white" | "warm";
  headingAs?: "h2" | "h3";
  showViewAllLink?: boolean;
}

const GROUP_THEME_CLASSES = [
  "amenity-group--comfort",
  "amenity-group--services",
  "amenity-group--convenience",
] as const;

export default function AmenitiesSection({
  categories,
  ok,
  error,
  heading,
  description,
  variant = "warm",
  headingAs = "h2",
  showViewAllLink = false,
}: AmenitiesSectionProps) {
  const HeadingTag = headingAs;
  const [categoryList, setCategoryList] =
    useState<AmenityCategoryGroup[]>(categories);
  const [isOk, setIsOk] = useState(ok);
  const [errorMessage, setErrorMessage] = useState(error);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    setCategoryList(categories);
    setIsOk(ok);
    setErrorMessage(error);
  }, [categories, ok, error]);

  async function handleRetry() {
    if (retrying) return;
    setRetrying(true);
    try {
      const result = await fetchPublicAmenities();
      setIsOk(result.ok);
      if (result.ok) setCategoryList(result.categories);
      setErrorMessage(result.error);
    } finally {
      setRetrying(false);
    }
  }

  const populatedGroups = categoryList.filter(
    (group) => group.amenities.length > 0
  );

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
            <Link href="/amenities" className="text-link">
              Explore all amenities{" "}
              <i className="fas fa-arrow-right" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        {!isOk ? (
          <div
            role="status"
            style={{
              backgroundColor: "#fff8eb",
              border: "1px solid #e6c891",
              borderRadius: "8px",
              padding: "24px",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "16px",
            }}
          >
            <div>
              <p
                style={{
                  margin: 0,
                  fontWeight: 600,
                  color: "#5b210e",
                }}
              >
                Unable to load hotel amenities
              </p>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: "0.94rem",
                  color: "#6b5444",
                }}
              >
                {errorMessage ||
                  "We could not load our amenities list right now. Please try again."}
              </p>
            </div>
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

        {populatedGroups.length > 0 ? (
          <div className="amenity-groups" data-aos="fade-up">
            {populatedGroups.map((group, idx) => {
              const themeClass =
                GROUP_THEME_CLASSES[idx % GROUP_THEME_CLASSES.length];
              return (
                <section
                  className={`amenity-group ${themeClass}`}
                  key={group.id || group.name}
                  aria-label={group.name}
                >
                  <h3 className="amenity-group__title">{group.name}</h3>
                  <div className="amenities-list">
                    {group.amenities.map((amenity) => (
                      <div
                        className="amenity-cell"
                        key={amenity.id || `${group.id}-${amenity.name}`}
                      >
                        <div className="amenity-cell__icon">
                          <AmenityIcon icon={amenity.icon} size={32} />
                        </div>
                        <h4 className="amenity-cell__title">{amenity.name}</h4>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : isOk ? (
          <div
            style={{
              backgroundColor: "#fff6f6ff",
              border: "1px solid #e6d5b8",
              borderRadius: "8px",
              padding: "28px 24px",
              textAlign: "center",
              color: "#5c4636",
            }}
          >
            <p style={{ margin: 0, fontWeight: 500 }}>
              Hotel amenities are currently being updated. Please check back
              shortly or contact our front desk for assistance.
            </p>
          </div>
        ) : null}
      </div>
    </section >
  );
}
