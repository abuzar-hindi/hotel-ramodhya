import { Suspense } from "react";
import Link from "next/link";
import BookingEnquiryForm from "@/components/BookingEnquiryForm";
import type { RoomItem } from "@/data/rooms";
import { SITE_CONFIG } from "@/data/site";
import type { PublicSiteSettings } from "@/lib/public-api";

export default function LocationContactSection({
  settings,
  rooms,
  variant = "white",
  showEnquiryForm = false,
}: {
  settings?: PublicSiteSettings;
  rooms?: RoomItem[];
  variant?: "white" | "warm";
  showEnquiryForm?: boolean;
}) {
  const hotelName = settings?.name || SITE_CONFIG.name;
  const address = settings?.address || SITE_CONFIG.address;
  const phonePrimary = settings?.phonePrimary || SITE_CONFIG.phonePrimary;
  const phoneSecondary = settings?.phoneSecondary || SITE_CONFIG.phoneSecondary;
  const email = settings?.email || SITE_CONFIG.email;
  const whatsappUrl = settings?.whatsappUrl || SITE_CONFIG.whatsappUrl;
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
        <div
          className="section-header section-header--center"
          data-aos="fade-down"
        >
          <h2 className="section-title">Visit Hotel Ramodhya</h2>
          <div className="section-rule" />
          <p className="section-subtitle">
            Find us on Ram Path, Ayodhya. Our reception is here to help with
            your stay.
          </p>
        </div>

        <div className="location-grid" data-aos="fade-up">
          <div className="location-card">
            <h3 className="location-card__heading">{hotelName}</h3>

            <ul className="location-card__list">
              <li>
                <span className="location-card__icon" aria-hidden="true">
                  <i className="fas fa-map-marker-alt" />
                </span>
                <div>
                  <strong>Our Location</strong>
                  <p>{address}</p>
                </div>
              </li>

              <li>
                <span className="location-card__icon" aria-hidden="true">
                  <i className="fas fa-phone-alt" />
                </span>
                <div>
                  <strong>Reception</strong>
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
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <i className="fas fa-directions" aria-hidden="true" /> Get
                directions
              </a>
              <a href={`tel:${phonePrimary}`} className="btn btn-outline">
                <i className="fas fa-phone-alt" aria-hidden="true" /> Call
                reception
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
              >
                WhatsApp reception
              </a>
              {!showEnquiryForm ? (
                <Link
                  href="/contactus#booking-enquiry"
                  className="btn btn-outline"
                >
                  Room enquiry
                </Link>
              ) : null}
            </div>
          </div>

          <div className="location-map-wrap location-map-wrap--inline">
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
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="location-map-directions"
            >
              Get directions{" "}
              <i className="fas fa-external-link-alt" aria-hidden="true" />
            </a>
          </div>
        </div>

        {showEnquiryForm ? (
          <div className="location-enquiry">
            <Suspense
              fallback={
                <div className="enquiry-card">
                  <p>Loading booking enquiry form...</p>
                </div>
              }
            >
              <BookingEnquiryForm
                rooms={rooms}
                heading="Room enquiry"
                description="Share your name and phone number; we’ll confirm availability with you."
                contactInfo={{
                  name: hotelName,
                  phonePrimary,
                  email,
                  whatsappUrl,
                }}
              />
            </Suspense>
          </div>
        ) : null}
      </div>
    </section>
  );
}
