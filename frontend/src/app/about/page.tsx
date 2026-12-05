import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import BreadcrumbBanner from "@/components/BreadcrumbBanner";
import JsonLd from "@/components/JsonLd";
import { SITE_URL } from "@/data/site";
import { fetchPublicBootstrap } from "@/lib/public-api";
import {
  absoluteUrl,
  breadcrumbNode,
  buildMetadata,
  hotelNode,
  organizationNode,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  path: "/about",
  title: "About Hotel Ramodhya | Hospitality on Ram Path, Ayodhya",
  description:
    "Learn about Hotel Ramodhya on Ram Path, Ayodhya — comfortable rooms, modern guest amenities, and welcoming service for families, pilgrims, and business travelers.",
  keywords:
    "About Hotel Ramodhya, Ram Path Ayodhya hotel, family stay Ayodhya, comfortable rooms Ayodhya",
  ogTitle: "About Hotel Ramodhya | Ram Path, Ayodhya",
  ogDescription:
    "Comfortable rooms, hygiene standards, and 24-hour hospitality on Ram Path in Ayodhya.",
});

export default async function AboutPage() {
  const { settings } = await fetchPublicBootstrap();
  const pageUrl = absoluteUrl("/about");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: "About Us | Hotel Ramodhya",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#hotel` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
      },
      {
        "@type": "AboutPage",
        "@id": `${pageUrl}#about`,
        url: pageUrl,
        name: "About Hotel Ramodhya",
        mainEntity: { "@id": `${SITE_URL}/#hotel` },
      },
      breadcrumbNode("/about", [
        { name: "Home", path: "/" },
        { name: "About Us", path: "/about" },
      ]),
      hotelNode(),
      organizationNode(),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <BreadcrumbBanner
        title="About Hotel Ramodhya"
        subtitle="Comfortable hospitality and welcoming stays on Ram Path, Ayodhya"
        backgroundImage="/images/uploads/s_4931/862_premium_deluxe_room_1_.webp"
        showImage
      />

      <main id="main-content">
        <section className="section section--white">
          <div className="site-container intro-grid">
            <div className="intro-copy" data-aos="fade-right">
              <h2 className="section-title">
                A Peaceful Base in the Sacred City of Ayodhya
              </h2>
              <p>
                Welcome to {settings.name}, situated at {settings.address}. We
                are dedicated to offering pilgrims, families, and business
                guests a relaxing stay experience that pairs modern conveniences
                with warm hospitality.
              </p>
              <p>
                Every room is thoughtfully maintained with comfortable bedding,
                air conditioning, private bathrooms, and responsive support from
                our 24-hour front desk team.
              </p>
              <Link href="/rooms" className="btn btn-primary">
                Check Room Availability
              </Link>
            </div>

            <div className="intro-collage" data-aos="fade-left">
              <Image
                src="/images/uploads/827/5761hotel_ramodhya_2_.webp"
                alt="Hotel Ramodhya exterior elevation on Ram Path, Ayodhya"
                width={650}
                height={360}
                sizes="(max-width: 767px) 100vw, 540px"
                className="intro-collage__img intro-collage__img--tall"
              />
              <Image
                src="/images/uploads/827/5035premium_deluxe_room_2_.webp"
                alt="Hotel Ramodhya bedroom interior"
                width={420}
                height={300}
                sizes="(max-width: 767px) 50vw, 260px"
                className="intro-collage__img"
              />
              <Image
                src="/images/uploads/s_4931/hotel_ramodhya_1__4126.webp"
                alt="Hotel Ramodhya reception area"
                width={420}
                height={300}
                sizes="(max-width: 767px) 50vw, 260px"
                className="intro-collage__img"
              />
            </div>
          </div>
        </section>

        <section className="section section--warm">
          <div className="site-container">
            <div className="about-pillars-grid" data-aos="fade-up">
              <article className="about-pillar-card">
                <h2>Why Choose Hotel Ramodhya</h2>
                <ul>
                  <li>Comfortable and thoughtfully designed accommodations</li>
                  <li>
                    Prime Ram Path location with easy access to Shri Ram Mandir
                    and major temples
                  </li>
                  <li>Warm hospitality and attentive guest services</li>
                  <li>Clean, hygienic, and family-friendly environment</li>
                  <li>24/7 front desk assistance and travel guidance</li>
                  <li>Elevator access and CCTV-monitored premises</li>
                </ul>
              </article>

              <article className="about-pillar-card">
                <h2>Our Facilities &amp; Services</h2>
                <ul>
                  <li>Air-conditioned guest rooms with comfortable bedding</li>
                  <li>Complimentary high-speed Wi-Fi access</li>
                  <li>Flat-screen LED television and fresh towels/toiletries</li>
                  <li>Attached private bathrooms with hot and cold water</li>
                  <li>Daily housekeeping and complimentary drinking water</li>
                  <li>Flexible check-in and check-out assistance</li>
                </ul>
              </article>

              <article className="about-pillar-card">
                <h2>Our Commitment</h2>
                <p>
                  Whether you are visiting Ayodhya for spiritual darshan, family
                  gatherings, or work, our team strives to make your stay smooth,
                  restful, and memorable from arrival through departure.
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
