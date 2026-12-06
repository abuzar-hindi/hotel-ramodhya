import Link from "next/link";
import Image from "next/image";
import {
  getAttractionDirectionsUrl,
  type AttractionItem,
} from "@/data/attractions";

interface AttractionsSectionProps {
  attractions: AttractionItem[];
  heading: string;
  description?: string;
  variant?: "white" | "warm";
  headingAs?: "h2" | "h3";
  showViewAllLink?: boolean;
}

export default function AttractionsSection({
  attractions,
  heading,
  description,
  variant = "warm",
  headingAs = "h2",
  showViewAllLink = false,
}: AttractionsSectionProps) {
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
            <Link href="/attractions" className="text-link">
              Explore all attractions{" "}
              <i className="fas fa-arrow-right" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        <div className="attractions-grid" data-aos="fade-up">
          {attractions.map((item) => (
            <article className="attraction-card" key={item.title}>
              <div className="attraction-card__media">
                <a
                  href={item.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${item.title} on Google Maps`}
                >
                  <Image
                    src={item.image}
                    alt={item.alt}
                    title={item.alt}
                    width={480}
                    height={340}
                    sizes="(max-width: 767px) 100vw, (max-width: 1100px) 50vw, 380px"
                    className="attraction-card__img"
                  />
                </a>
              </div>
              <div className="attraction-card__body">
                <h3 className="attraction-card__title">{item.title}</h3>
                <p className="attraction-card__meta">
                  <span>{item.subtitle}</span>
                  {typeof item.roadDistanceKm === "number" &&
                  Number.isFinite(item.roadDistanceKm) ? (
                    <span>Approx. {item.roadDistanceKm} km from the hotel</span>
                  ) : null}
                </p>
                <div className="attraction-card__actions">
                  <a
                    href={getAttractionDirectionsUrl(item)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                  >
                    <i className="fas fa-directions" aria-hidden="true" />
                    Get directions
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
