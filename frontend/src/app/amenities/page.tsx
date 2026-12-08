import type { Metadata } from "next";
import Link from "next/link";
import BreadcrumbBanner from "@/components/BreadcrumbBanner";
import AmenitiesSection from "@/components/AmenitiesSection";
import JsonLd from "@/components/JsonLd";
import { SITE_URL } from "@/data/site";
import { fetchPublicAmenities } from "@/lib/public-api";
import {
  absoluteUrl,
  breadcrumbNode,
  buildMetadata,
  hotelNode,
  organizationNode,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  path: "/amenities",
  title: "Hotel Amenities & Facilities on Ram Path, Ayodhya | Hotel Ramodhya",
  description:
    "Explore modern amenities at Hotel Ramodhya on Ram Path, Ayodhya including air conditioning, high-speed Wi-Fi, elevator access, CCTV security, and 24-hour support.",
  keywords:
    "Hotel Ramodhya amenities, Ram Path Ayodhya hotel facilities, Wi-Fi rooms Ayodhya, elevator hotel Ayodhya, family hotel amenities",
  ogTitle: "Amenities & Facilities | Hotel Ramodhya, Ayodhya",
  ogDescription:
    "Discover room facilities, Wi-Fi, elevator access, daily housekeeping, and 24/7 assistance at Hotel Ramodhya.",
});

export default async function AmenitiesPage() {
  const amenitiesResult = await fetchPublicAmenities();
  const pageUrl = absoluteUrl("/amenities");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: "Hotel Amenities | Hotel Ramodhya",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#hotel` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
      },
      breadcrumbNode("/amenities", [
        { name: "Home", path: "/" },
        { name: "Amenities", path: "/amenities" },
      ]),
      hotelNode(),
      organizationNode(),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <BreadcrumbBanner
        title="Amenities & guest services"
        subtitle="Practical conveniences at Hotel Ramodhya on Ram Path, Ayodhya"
      />

      <main id="main-content">
        <AmenitiesSection
          categories={amenitiesResult.categories}
          ok={amenitiesResult.ok}
          error={amenitiesResult.error}
          heading="Modern amenities for a pleasant stay"
          description="Enjoy essential conveniences including complimentary Wi-Fi, air conditioning, daily housekeeping, elevator access, and 24-hour front desk assistance."
          variant="white"
          headingAs="h2"
        />

        <section className="section section--warm" style={{ paddingTop: "36px", paddingBottom: "48px" }}>
          <div className="site-container">
            <Link href="/rooms" className="btn btn-primary">
              Check room availability
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
