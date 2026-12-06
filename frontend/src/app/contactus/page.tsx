import { Suspense } from "react";
import type { Metadata } from "next";
import BreadcrumbBanner from "@/components/BreadcrumbBanner";
import BookingEnquiryForm from "@/components/BookingEnquiryForm";
import JsonLd from "@/components/JsonLd";
import { SITE_CONFIG, SITE_URL } from "@/data/site";
import { fetchPublicBootstrap } from "@/lib/public-api";
import {
  absoluteUrl,
  breadcrumbNode,
  buildMetadata,
  hotelNode,
  organizationNode,
  websiteNode,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  path: "/contactus",
  title: "Contact & Directions | Hotel Ramodhya on Ram Path, Ayodhya",
  description:
    "Contact Hotel Ramodhya at Jalpa Colony, Ram Path, Ayodhya for room enquiries, check-in help, phone numbers, email, and Google Maps directions.",
  keywords:
    "Hotel Ramodhya contact, Hotel Ramodhya phone number, Ram Path Ayodhya hotel address, Ayodhya hotel directions, Hotel Ramodhya booking enquiry",
  ogTitle: "Contact Hotel Ramodhya | Ram Path, Ayodhya",
  ogDescription:
    "Reach Hotel Ramodhya on Ram Path, Ayodhya by phone, WhatsApp, or email, or get Google Maps directions to the property.",
});

export default async function ContactUsPage() {
  const { rooms, settings } = await fetchPublicBootstrap();
  const pageUrl = absoluteUrl("/contactus");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": `${pageUrl}#contactpage`,
        url: pageUrl,
        name: "Contact Hotel Ramodhya",
        description: `Get in touch with Hotel Ramodhya located at ${SITE_CONFIG.address}. Call ${SITE_CONFIG.phonePrimary} for room bookings and guest assistance.`,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#hotel` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      breadcrumbNode("/contactus", [
        { name: "Home", path: "/" },
        { name: "Contact Us", path: "/contactus" },
      ]),
      hotelNode(),
      organizationNode(),
      websiteNode(),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <BreadcrumbBanner
        title="Contact & directions"
        subtitle="Reach our front desk team at Jalpa Colony, Ram Path, Ayodhya"
      />

      <main id="main-content" className="section section--white">
        <div className="site-container">
          <div className="section-header" data-aos="fade-down">
            <h2 className="section-title">Get in Touch with Hotel Ramodhya</h2>
            <p className="section-subtitle">
              Contact us for room availability enquiries, group bookings, or
              arrival assistance along Ram Path in Ayodhya.
            </p>
          </div>

          <div className="contact-cards-row" data-aos="fade-up">
            <div className="contact-mini-card">
              <h3>Speak with Front Desk</h3>
              <p>
                <a href={`tel:${settings.phonePrimary}`}>
                  <i className="fas fa-phone-alt" aria-hidden="true" />{" "}
                  {settings.phonePrimary}
                </a>
              </p>
              {settings.phoneSecondary ? (
                <p>
                  <a href={`tel:${settings.phoneSecondary}`}>
                    <i className="fas fa-phone-alt" aria-hidden="true" />{" "}
                    {settings.phoneSecondary}
                  </a>
                </p>
              ) : null}
            </div>

            <div className="contact-mini-card">
              <h3>Direct Messages</h3>
              <p>
                <a href={`mailto:${settings.email}`}>
                  <i className="fas fa-envelope" aria-hidden="true" />{" "}
                  {settings.email}
                </a>
              </p>
              <p>
                <a
                  href={settings.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fab fa-whatsapp" aria-hidden="true" /> Message on
                  WhatsApp
                </a>
              </p>
            </div>

            <div className="contact-mini-card">
              <h3>Ram Path, Ayodhya</h3>
              <p>{settings.address}</p>
              <p>
                <a
                  href={settings.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-mini-card__link"
                >
                  Get Directions on Google Maps{" "}
                  <i className="fas fa-external-link-alt" aria-hidden="true" />
                </a>
              </p>
            </div>
          </div>

          <div className="contact-layout" data-aos="fade-up">
            <div className="location-card">
              <h2 className="location-card__heading">
                Hotel Location &amp; Directions
              </h2>
              <p style={{ marginBottom: "18px" }}>
                Hotel Ramodhya is located in Jalpa Colony along Ram Path,
                Ayodhya — providing straightforward access for travelers arriving
                from Ayodhya Dham Railway Station, Maharishi Valmiki
                International Airport, and nearby temple routes.
              </p>

              <div className="location-map-wrap location-map-wrap--inline">
                <iframe
                  src={settings.mapsEmbedUrl}
                  className="location-map-frame"
                  width="100%"
                  height="380"
                  loading="eager"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Hotel Ramodhya location on Google Maps"
                  allowFullScreen
                />
              </div>

              <div className="location-card__actions" style={{ marginTop: "20px" }}>
                <a
                  href={settings.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  <i className="fas fa-directions" aria-hidden="true" /> Open
                  Directions in Google Maps
                </a>
              </div>
            </div>

            <Suspense
              fallback={
                <div className="enquiry-card">
                  <p>Loading booking enquiry form...</p>
                </div>
              }
            >
              <BookingEnquiryForm
                rooms={rooms}
                contactInfo={{
                  name: settings.name,
                  phonePrimary: settings.phonePrimary,
                  email: settings.email,
                  whatsappUrl: settings.whatsappUrl,
                }}
              />
            </Suspense>
          </div>
        </div>
      </main>
    </>
  );
}
