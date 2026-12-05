import type { Metadata } from "next";
import BreadcrumbBanner from "@/components/BreadcrumbBanner";
import BlogGridSection from "@/components/BlogGridSection";
import JsonLd from "@/components/JsonLd";
import { BLOG_ARTICLES } from "@/data/blogs";
import { SITE_CONFIG, SITE_URL } from "@/data/site";
import {
  absoluteUrl,
  breadcrumbNode,
  buildMetadata,
  hotelNode,
  organizationNode,
  websiteNode,
} from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  path: "/blogs",
  title: "Ayodhya Travel Guides & Hotel Insights | Hotel Ramodhya",
  description:
    "Read practical travel advice, Ram Path stay tips, and accommodation planning guides from Hotel Ramodhya in Ayodhya.",
  keywords:
    "Ayodhya travel blog, Hotel Ramodhya travel tips, Ram Path Ayodhya accommodation guide, family trip Ayodhya",
  ogTitle: "Travel Guides & Stay Insights | Hotel Ramodhya, Ayodhya",
  ogDescription:
    "Useful travel recommendations and hotel planning tips for visiting Ayodhya and staying along Ram Path.",
});

export default function BlogsPage() {
  const pageUrl = absoluteUrl("/blogs");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: "Blogs | Hotel Ramodhya",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#hotel` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
      },
      breadcrumbNode("/blogs", [
        { name: "Home", path: "/" },
        { name: "Blogs", path: "/blogs" },
      ]),
      {
        "@type": "Blog",
        "@id": `${pageUrl}#blog`,
        url: pageUrl,
        name: `${SITE_CONFIG.name} Travel Guides`,
        publisher: { "@id": `${SITE_URL}/#organization` },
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
        title="Ayodhya travel guides & insights"
        subtitle="Practical tips for planning a comfortable stay along Ram Path"
      />

      <main id="main-content">
        <BlogGridSection
          articles={BLOG_ARTICLES}
          heading="Travel tips, guides & hotel insights"
          description="Informative guides covering location planning, room comfort, and sightseeing preparation for your visit to Ayodhya."
          variant="white"
          headingAs="h2"
        />
      </main>
    </>
  );
}
