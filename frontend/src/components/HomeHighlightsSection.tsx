import Link from "next/link";
import Image from "next/image";
import type { AmenityItem } from "@/data/amenities";
import {
  getAttractionDirectionsUrl,
  type AttractionItem,
} from "@/data/attractions";

export default function HomeHighlightsSection({
  amenities,
  attractions,
}: {
  amenities: AmenityItem[];
  attractions: AttractionItem[];
}) {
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

              <div className="highlight-amenities">
                {amenities.slice(0, 6).map((amenity) => (
                  <div className="highlight-amenity" key={amenity.name}>
                    <Image
                      src={amenity.icon}
                      alt=""
                      width={24}
                      height={24}
                      aria-hidden="true"
                    />
                    <span>{amenity.name}</span>
                  </div>
                ))}
              </div>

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
                {attractions.slice(0, 4).map((item) => (
                  <li key={item.title}>
                    <a
                      href={getAttractionDirectionsUrl(item)}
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
                        </span>
                      </span>
                      <span className="highlight-landmark__map">
                        Directions{" "}
                        <i className="fas fa-arrow-right" aria-hidden="true" />
                      </span>
                    </a>
                  </li>
                ))}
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
