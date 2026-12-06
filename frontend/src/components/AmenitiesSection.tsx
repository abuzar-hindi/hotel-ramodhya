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
  type AmenityGroup = {
    title: string;
    className: string;
    matches: RegExp;
    amenities: AmenityItem[];
  };
  const convenienceGroup: AmenityGroup = {
    title: "Guest Convenience",
    className: "amenity-group--convenience",
    matches: /wi-fi|wifi|travel|attraction|parking|assistance|information/i,
    amenities: [],
  };
  const groups: AmenityGroup[] = [
    {
      title: "Room Comfort",
      className: "amenity-group--comfort",
      matches: /air conditioning|bathroom|water|tv|bed|family|non-smoking/i,
      amenities: [],
    },
    {
      title: "Hotel Services",
      className: "amenity-group--services",
      matches: /front desk|housekeeping|staff|security|elevator|check-in|hygienic/i,
      amenities: [],
    },
    convenienceGroup,
  ];

  for (const amenity of amenities) {
    const group =
      groups.find((candidate) => candidate.matches.test(amenity.name)) ??
      convenienceGroup;
    group.amenities.push(amenity);
  }
  const populatedGroups = groups.filter((group) => group.amenities.length > 0);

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

        <div className="amenity-groups" data-aos="fade-up">
          {populatedGroups.map((group) => (
            <section
              className={`amenity-group ${group.className}`}
              key={group.title}
              aria-label={group.title}
            >
              <h3 className="amenity-group__title">{group.title}</h3>
              <div className="amenities-list">
                {group.amenities.map((amenity) => (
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
                    <h4 className="amenity-cell__title">{amenity.name}</h4>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
