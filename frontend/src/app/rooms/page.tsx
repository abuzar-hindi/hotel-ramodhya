import { Suspense } from "react";
import type { Metadata } from "next";
import BreadcrumbBanner from "@/components/BreadcrumbBanner";
import RoomsExplorer from "@/components/RoomsExplorer";
import JsonLd from "@/components/JsonLd";
import { SITE_URL } from "@/data/site";
import { fetchPublicBootstrap, fetchPublicRoomsCatalog } from "@/lib/public-api";
import {
  absoluteUrl,
  breadcrumbNode,
  buildMetadata,
  hotelNode,
  organizationNode,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  path: "/rooms",
  title: "Rooms & Date Availability on Ram Path, Ayodhya | Hotel Ramodhya",
  description:
    "Check your stay dates and explore comfortable, air-conditioned rooms at Hotel Ramodhya on Ram Path, Ayodhya.",
  keywords:
    "Hotel Ramodhya rooms, Ram Path Ayodhya hotel booking, Premium Deluxe Room Ayodhya, check room availability Ayodhya",
  ogTitle: "Rooms & Availability | Hotel Ramodhya on Ram Path, Ayodhya",
  ogDescription:
    "Select your check-in and check-out dates to view rooms and send a booking enquiry at Hotel Ramodhya.",
});

export default async function RoomsPage() {
  const [{ settings }, catalog] = await Promise.all([
    fetchPublicBootstrap(),
    fetchPublicRoomsCatalog(),
  ]);
  const rooms = catalog.rooms;
  const pageUrl = absoluteUrl("/rooms");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: "Rooms | Hotel Ramodhya",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#hotel` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
      },
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#collection`,
        url: pageUrl,
        name: "Rooms at Hotel Ramodhya",
        mainEntity: { "@id": `${pageUrl}#roomlist` },
      },
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#roomlist`,
        itemListElement: rooms.map((room, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          url: absoluteUrl(`/${room.slug}`),
          name: room.name,
        })),
      },
      breadcrumbNode("/rooms", [
        { name: "Home", path: "/" },
        { name: "Rooms", path: "/rooms" },
      ]),
      hotelNode(),
      organizationNode(),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <BreadcrumbBanner
        title="Rooms & date availability"
        subtitle="Select your stay dates to check availability across our accommodations on Ram Path, Ayodhya."
      />

      <main id="main-content">
        <Suspense
          fallback={
            <section className="section section--white">
              <div className="site-container">
                <p>Loading rooms and availability selector...</p>
              </div>
            </section>
          }
        >
          <RoomsExplorer
            initialRooms={rooms}
            initialCatalogOk={catalog.ok}
            initialCatalogError={catalog.error}
            phonePrimary={settings.phonePrimary}
          />
        </Suspense>
      </main>
    </>
  );
}
