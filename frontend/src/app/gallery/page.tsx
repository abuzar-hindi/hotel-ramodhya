import type { Metadata } from "next";
import Link from "next/link";
import BreadcrumbBanner from "@/components/BreadcrumbBanner";
import GallerySlider from "@/components/GallerySlider";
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
  path: "/gallery",
  title: "Photo Gallery | Hotel Ramodhya on Ram Path, Ayodhya",
  description:
    "Explore photos of Hotel Ramodhya on Ram Path, Ayodhya — building exterior, reception lobby, Premium Deluxe rooms, and private bathrooms.",
  keywords:
    "Hotel Ramodhya photos, Hotel Ramodhya gallery, Ram Path Ayodhya room photos, Ayodhya hotel interiors",
  ogTitle: "Photo Gallery | Hotel Ramodhya, Ayodhya",
  ogDescription:
    "Take a visual tour of Hotel Ramodhya's exterior, lobby, and rooms on Ram Path in Ayodhya.",
});

export default async function GalleryPage() {
  const { settings } = await fetchPublicBootstrap();
  const galleryImages = settings.fullGallery;
  const pageUrl = absoluteUrl("/gallery");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: "Gallery | Hotel Ramodhya",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#hotel` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
      },
      breadcrumbNode("/gallery", [
        { name: "Home", path: "/" },
        { name: "Gallery", path: "/gallery" },
      ]),
      {
        "@type": "ImageGallery",
        "@id": `${pageUrl}#gallery`,
        name: "Hotel Ramodhya Photo Gallery",
        url: pageUrl,
        about: { "@id": `${SITE_URL}/#hotel` },
        associatedMedia: galleryImages.map((img) => ({
          "@type": "ImageObject",
          contentUrl: absoluteUrl(img.src),
          name: img.alt,
        })),
      },
      hotelNode(),
      organizationNode(),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <BreadcrumbBanner
        title="Property photo gallery"
        subtitle="Explore Hotel Ramodhya's exterior, lobby, and rooms in Ayodhya"
        backgroundImage="/images/uploads/s_4931/118_premium_deluxe_room_3_.webp"
        showImage
      />

      <main id="main-content">
        <GallerySlider
          images={galleryImages}
          heading="Inside Hotel Ramodhya"
          description="Browse real photography of our property exterior, reception seating area, guest rooms, and attached bathrooms."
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
