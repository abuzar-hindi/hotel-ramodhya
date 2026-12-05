import Link from "next/link";
import Image from "next/image";
import type { AmenityItem } from "@/data/amenities";

interface AmenitiesSectionProps {
  amenities: AmenityItem[];
  heading: string;
  description?: string;
  variant?: "white" | "warm";
  headingAs?: "h2" | "h3";
  showViewAllLink?: boolean;
}

export default function AmenitiesSection({
  amenities,
  heading,
  description,
  variant = "warm",
  headingAs = "h2",
  showViewAllLink = false,
}: AmenitiesSectionProps) {
  const HeadingTag = headingAs;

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

        <div className="amenities-list" data-aos="fade-up">
          {amenities.map((amenity) => (
            <div className="amenity-cell" key={amenity.name}>
              <div className="amenity-cell__icon">
                <Image
                  src={amenity.icon}
                  alt=""
                  width={32}
                  height={32}
                  aria-hidden="true"
                />
              </div>
              <h3 className="amenity-cell__title">{amenity.name}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
