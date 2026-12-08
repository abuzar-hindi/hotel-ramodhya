import type { Metadata } from "next";
import Link from "next/link";
import BreadcrumbBanner from "@/components/BreadcrumbBanner";
import AttractionsSection from "@/components/AttractionsSection";
import JsonLd from "@/components/JsonLd";
import { getAttractionDirectionsUrl } from "@/data/attractions";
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
  path: "/attractions",
  title: "Nearby Temples & Attractions in Ayodhya | Hotel Ramodhya on Ram Path",
  description:
    "Explore Shri Ram Mandir, Hanuman Garhi, Kanak Bhawan, Saryu Ghat, Ayodhya Dham Railway Station, and other landmarks near Hotel Ramodhya on Ram Path.",
  keywords:
    "Ayodhya attractions, Shri Ram Mandir distance, Hanuman Garhi, Kanak Bhawan, Saryu Ghat, Hotel Ramodhya Ram Path",
  ogTitle: "Nearby Landmarks & Attractions | Hotel Ramodhya, Ayodhya",
  ogDescription:
    "Discover famous temples, sacred ghats, and transit hubs easily accessible from Hotel Ramodhya on Ram Path.",
});

export default async function AttractionsPage() {
  const { attractions, settings } = await fetchPublicBootstrap();
  const hotelOrigin = `${settings.name}, ${settings.geo.latitude}, ${settings.geo.longitude}`;
  const pageUrl = absoluteUrl("/attractions");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: "Nearby Attractions | Hotel Ramodhya",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#hotel` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
      },
      breadcrumbNode("/attractions", [
        { name: "Home", path: "/" },
        { name: "Attractions", path: "/attractions" },
      ]),
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#attractions`,
        name: "Top Attractions Near Hotel Ramodhya",
        itemListElement: attractions.map((item, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "TouristAttraction",
            name: item.title,
            url: item.mapUrl || getAttractionDirectionsUrl(item, hotelOrigin),
          },
        })),
      },
      hotelNode(),
      organizationNode(),
      websiteNode(),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <BreadcrumbBanner
        title="Nearby attractions in Ayodhya"
        subtitle="Sacred temples, ghats, and transport connections accessible from Ram Path"
        backgroundImage="/images/uploads/s_4931/374_premium_deluxe_room_3_.webp"
        showImage
      />

      <main id="main-content">
        <AttractionsSection
          attractions={attractions}
          heading="Landmarks & destinations near Hotel Ramodhya"
          description="Experience the spiritual and cultural heritage of Ayodhya with convenient access from Jalpa Colony, Ram Path."
          variant="white"
          headingAs="h2"
          hotelOrigin={hotelOrigin}
        />

        <section
          className="section section--warm"
          style={{ paddingTop: "36px", paddingBottom: "48px" }}
        >
          <div className="site-container">
            <Link href="/rooms" className="btn btn-primary">
              Plan your stay on Ram Path
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
