import type { Metadata } from "next";
import Link from "next/link";
import BreadcrumbBanner from "@/components/BreadcrumbBanner";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";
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
  path: "/faqs",
  title: "Frequently Asked Questions | Hotel Ramodhya on Ram Path, Ayodhya",
  description:
    "Find answers to common questions about room amenities, family stays, early check-in, security, and location at Hotel Ramodhya on Ram Path, Ayodhya.",
  keywords:
    "Hotel Ramodhya FAQs, Ayodhya hotel booking questions, check-in timing Hotel Ramodhya, Ram Path Ayodhya hotel",
  ogTitle: "Guest FAQs | Hotel Ramodhya, Ayodhya",
  ogDescription:
    "Common guest questions regarding accommodations, amenities, check-in policies, and bookings at Hotel Ramodhya.",
});

export default async function FaqsPage() {
  const { settings } = await fetchPublicBootstrap();
  const pageUrl = absoluteUrl("/faqs");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: "FAQs | Hotel Ramodhya",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#hotel` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
      },
      breadcrumbNode("/faqs", [
        { name: "Home", path: "/" },
        { name: "FAQs", path: "/faqs" },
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
        title="Frequently asked questions"
        subtitle="Helpful information about rooms, check-in policies, and amenities at Hotel Ramodhya"
      />

      <main id="main-content" className="section section--white">
        <div className="site-container">
          <div className="section-header" data-aos="fade-down">
            <h2 className="section-title">Answers to common questions</h2>
            <p className="section-subtitle">
              Everything guests frequently ask before booking a stay at Hotel
              Ramodhya along Ram Path in Ayodhya.
            </p>
          </div>

          <FaqAccordion faqs={settings.faqs} />

          <div className="section-footer-cta">
            <Link href="/contactus#booking-enquiry" className="btn btn-primary">
              Send booking enquiry
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
