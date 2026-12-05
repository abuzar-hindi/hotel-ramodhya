import Link from "next/link";
import { SITE_CONFIG } from "@/data/site";
import type { PublicSiteSettings } from "@/lib/public-api";

export default function LocationContactSection({
  settings,
  variant = "white",
}: {
  settings?: PublicSiteSettings;
  variant?: "white" | "warm";
}) {
  const address = settings?.address || SITE_CONFIG.address;
  const phonePrimary = settings?.phonePrimary || SITE_CONFIG.phonePrimary;
  const phoneSecondary = settings?.phoneSecondary || SITE_CONFIG.phoneSecondary;
  const email = settings?.email || SITE_CONFIG.email;
  const checkInTime = settings?.checkInTime || SITE_CONFIG.checkInTime;
  const checkOutTime = settings?.checkOutTime || SITE_CONFIG.checkOutTime;
  const directionsUrl = settings?.directionsUrl || SITE_CONFIG.directionsUrl;
  const mapsEmbedUrl = settings?.mapsEmbedUrl || SITE_CONFIG.mapsEmbedUrl;

  return (
    <section
      className={`section${variant === "warm" ? " section--warm" : " section--white"}`}
      aria-label="Hotel location and contact information"
    >
      <div className="site-container">
        <div className="section-header" data-aos="fade-down">
          <h2 className="section-title">
            Visit Hotel Ramodhya on Ram Path, Ayodhya
          </h2>
          <p className="section-subtitle">
            Conveniently situated in Jalpa Colony along Ram Path for effortless
            access to Ayodhya&apos;s revered temples and transit points.
          </p>
        </div>

        <div className="location-grid" data-aos="fade-up">
          <div className="location-card">
            <h3 className="location-card__heading">Front Desk &amp; Directions</h3>

            <ul className="location-card__list">
              <li>
                <span className="location-card__icon" aria-hidden="true">
                  <i className="fas fa-map-marker-alt" />
                </span>
                <div>
                  <strong>Address</strong>
                  <p>{address}</p>
                </div>
              </li>

              <li>
                <span className="location-card__icon" aria-hidden="true">
                  <i className="fas fa-phone-alt" />
                </span>
                <div>
                  <strong>Phone Numbers</strong>
                  <p>
                    <a href={`tel:${phonePrimary}`}>{phonePrimary}</a>
                    {phoneSecondary ? (
                      <>
                        {" · "}
                        <a href={`tel:${phoneSecondary}`}>{phoneSecondary}</a>
                      </>
                    ) : null}
                  </p>
                </div>
              </li>

              <li>
                <span className="location-card__icon" aria-hidden="true">
                  <i className="fas fa-envelope" />
                </span>
                <div>
                  <strong>Email</strong>
                  <p>
                    <a href={`mailto:${email}`}>{email}</a>
                  </p>
                </div>
              </li>

              <li>
                <span className="location-card__icon" aria-hidden="true">
                  <i className="far fa-clock" />
                </span>
                <div>
                  <strong>Check-in &amp; Check-out</strong>
                  <p>
                    Check-in: {checkInTime} · Check-out: {checkOutTime}
                  </p>
                </div>
              </li>
            </ul>

            <div className="location-card__actions">
              <Link href="/contactus#booking-enquiry" className="btn btn-primary">
                Send Booking Enquiry
              </Link>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
              >
                Get Directions{" "}
                <i className="fas fa-external-link-alt" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="location-map-wrap">
            <iframe
              src={mapsEmbedUrl}
              className="location-map-frame"
              width="100%"
              height="420"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Hotel Ramodhya location map on Ram Path, Ayodhya"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
