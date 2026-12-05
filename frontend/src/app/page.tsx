import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import HeroSlider from "@/components/HeroSlider";
import AvailabilityBar from "@/components/AvailabilityBar";
import RoomsSection from "@/components/RoomsSection";
import AmenitiesSection from "@/components/AmenitiesSection";
import GallerySlider from "@/components/GallerySlider";
import AttractionsSection from "@/components/AttractionsSection";
import LocationContactSection from "@/components/LocationContactSection";
import JsonLd from "@/components/JsonLd";
import { ATTRACTIONS } from "@/data/attractions";
import { SITE_URL } from "@/data/site";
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
  path: "/",
  title: "Hotel Ramodhya | Comfortable Hotel on Ram Path, Ayodhya",
  description:
    "Stay at Hotel Ramodhya in Jalpa Colony, Ram Path, Ayodhya. Clean air-conditioned rooms, modern amenities, and convenient access to Shri Ram Mandir and major landmarks.",
  keywords:
    "Hotel Ramodhya Ayodhya, hotel on Ram Path Ayodhya, stay near Shri Ram Mandir, family hotel Ayodhya, Premium Deluxe Room Ram Path",
  ogTitle: "Hotel Ramodhya | Comfortable Stay on Ram Path, Ayodhya",
  ogDescription:
    "Discover comfortable rooms, modern amenities, and warm hospitality at Hotel Ramodhya on Ram Path, Ayodhya.",
});

export default async function HomePage() {
  const { rooms, homeAmenities, settings } = await fetchPublicBootstrap();
  const homeAttractions = ATTRACTIONS.filter((a) => a.showOnHome);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...hotelNode(),
        brand: { "@id": `${SITE_URL}/#organization` },
        mainEntityOfPage: { "@id": `${SITE_URL}/#webpage` },
      },
      organizationNode(),
      websiteNode(),
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        url: SITE_URL,
        name: settings.name,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#hotel` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: absoluteUrl(settings.ogImage),
        },
        potentialAction: {
          "@type": "ReserveAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/rooms`,
          },
          result: {
            "@type": "LodgingReservation",
            name: "Room Booking",
          },
        },
      },
      breadcrumbNode("/", [{ name: "Home", path: "/" }]),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <main id="main-content">
        {/* 2. Hero Section */}
        <HeroSlider slides={settings.heroSlides} showOverlay />

        {/* 3. Compact Availability Search Bar */}
        <AvailabilityBar id="check-availability" floating />

        {/* 4. Rooms Preview */}
        <RoomsSection
          rooms={rooms}
          heading="Comfortable accommodations in Ayodhya"
          description="Thoughtfully maintained rooms on Ram Path designed for pilgrims, families, and business travelers."
          variant="white"
          headingAs="h2"
        />

        {/* 5a. Compact Hotel Introduction */}
        <section className="section section--warm" aria-label="About Hotel Ramodhya">
          <div className="site-container intro-grid">
            <div className="intro-copy" data-aos="fade-right">
              <h2 className="section-title">
                Warm hospitality on Ram Path, Ayodhya
              </h2>
              <p>
                {settings.name} is dedicated to providing guests with a peaceful,
                clean, and convenient stay experience. Located at{" "}
                {settings.address}, our property places visitors within easy
                reach of sacred temples, local markets, and transport hubs.
              </p>
              <p>
                Whether you are visiting Ayodhya for pilgrimage, family travel,
                or business, our attentive team ensures smooth check-in support,
                tidy rooms, and practical everyday comforts.
              </p>

              <div className="intro-facts">
                <div className="intro-fact">
                  <span className="intro-fact__label">Location</span>
                  <span className="intro-fact__value">{settings.shortAddress}</span>
                </div>
                <div className="intro-fact">
                  <span className="intro-fact__label">Reception</span>
                  <span className="intro-fact__value">24/7 Front desk support</span>
                </div>
                <div className="intro-fact">
                  <span className="intro-fact__label">Check-in &amp; Out</span>
                  <span className="intro-fact__value">
                    {settings.checkInTime} / {settings.checkOutTime}
                  </span>
                </div>
                <div className="intro-fact">
                  <span className="intro-fact__label">Stays</span>
                  <span className="intro-fact__value">Family-friendly &amp; CCTV secured</span>
                </div>
              </div>

              <Link href="/about" className="text-link">
                About Hotel Ramodhya{" "}
                <i className="fas fa-arrow-right" aria-hidden="true" />
              </Link>
            </div>

            <div className="intro-collage" data-aos="fade-left">
              <Image
                src="/images/uploads/827/5761hotel_ramodhya_2_.webp"
                alt="Hotel Ramodhya building facade in Ram Path, Ayodhya"
                width={650}
                height={360}
                sizes="(max-width: 767px) 100vw, 540px"
                className="intro-collage__img intro-collage__img--tall"
              />
              <Image
                src="/images/uploads/827/5035premium_deluxe_room_2_.webp"
                alt="Clean guest bedroom at Hotel Ramodhya"
                width={420}
                height={300}
                sizes="(max-width: 767px) 50vw, 260px"
                className="intro-collage__img"
              />
              <Image
                src="/images/uploads/s_4931/hotel_ramodhya_1__4126.webp"
                alt="Reception lobby at Hotel Ramodhya"
                width={420}
                height={300}
                sizes="(max-width: 767px) 50vw, 260px"
                className="intro-collage__img"
              />
            </div>
          </div>
        </section>

        {/* 5b. Key Amenities */}
        <AmenitiesSection
          amenities={homeAmenities}
          heading="Essential comforts for a relaxing stay"
          description="Every stay includes practical amenities designed to keep your visit restful and convenient."
          variant="white"
          headingAs="h2"
          showViewAllLink
        />

        {/* 5c. Gallery Preview */}
        <GallerySlider
          images={settings.homeGallery}
          heading="Inside Hotel Ramodhya"
          description="Explore photos of our exterior, reception lobby, and guest rooms."
          variant="warm"
          headingAs="h2"
          showViewAllLink
        />

        {/* 5d. Nearby Attractions */}
        <AttractionsSection
          attractions={homeAttractions}
          heading="Sacred sites & attractions in Ayodhya"
          description="Convenient road access from Ram Path to Shri Ram Mandir, Hanuman Garhi, Kanak Bhawan, and Saryu Ghat."
          variant="white"
          headingAs="h2"
          showViewAllLink
        />

        {/* 6. Location & Contact Section */}
        <LocationContactSection settings={settings} variant="warm" />
      </main>
    </>
  );
}
