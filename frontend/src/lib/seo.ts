import type { Metadata } from "next";
import { SITE_CONFIG, SITE_URL } from "@/data/site";

export interface PageSeoInput {
  path: string;
  title: string;
  description: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogType?: "website" | "article";
  ogImage?: string;
  noIndex?: boolean;
}

export function absoluteUrl(path: string): string {
  if (!path || path === "/") return SITE_URL;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildMetadata(input: PageSeoInput): Metadata {
  const canonical = absoluteUrl(input.path);
  const ogImg = input.ogImage
    ? absoluteUrl(input.ogImage)
    : absoluteUrl(SITE_CONFIG.ogImage);
  const ogTitle = input.ogTitle || input.title;
  const ogDesc = input.ogDescription || input.description;

  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords,
    authors: [{ name: SITE_CONFIG.name }],
    publisher: `${SITE_CONFIG.name} from ${SITE_CONFIG.name}`,
    alternates: input.noIndex
      ? undefined
      : {
        canonical,
      },
    robots: input.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      siteName: SITE_CONFIG.name,
      url: canonical,
      type: input.ogType || "website",
      title: ogTitle,
      description: ogDesc,
      locale: "en_IN",
      alternateLocale: ["en_US"],
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 630,
          alt: `${SITE_CONFIG.name} - Hotel in ${SITE_CONFIG.locality}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDesc,
      images: [ogImg],
      site: SITE_CONFIG.name,
    },
  };
}

export function hotelNode() {
  return {
    "@type": "Hotel",
    "@id": `${SITE_URL}/#hotel`,
    name: SITE_CONFIG.name,
    url: SITE_URL,
    description:
      "Hotel Ramodhya is a premium Hotel located at Behind Tiles Studio 5/5/7C/4 Jalpa Colony, Rampath, Ayodhya - 224001 offering comfortable accommodation with modern amenities for business and leisure travelers.",
    telephone: SITE_CONFIG.phonePrimary,
    email: SITE_CONFIG.email,
    image: absoluteUrl(SITE_CONFIG.ogImage),
    priceRange: SITE_CONFIG.priceRange,
    brand: { "@id": `${SITE_URL}/#organization` },
    areaServed: { "@type": "City", name: SITE_CONFIG.locality },
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE_CONFIG.address,
      addressLocality: SITE_CONFIG.locality,
      addressRegion: SITE_CONFIG.region,
      postalCode: SITE_CONFIG.postalCode,
      addressCountry: SITE_CONFIG.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SITE_CONFIG.geo.latitude,
      longitude: SITE_CONFIG.geo.longitude,
    },
    hasMap: `https://maps.google.com/?q=${SITE_CONFIG.geo.latitude},${SITE_CONFIG.geo.longitude}`,
    amenityFeature: [
      { "@type": "LocationFeatureSpecification", name: "Free WiFi", value: true },
      { "@type": "LocationFeatureSpecification", name: "Room Service", value: true },
      { "@type": "LocationFeatureSpecification", name: "Air Conditioning", value: true },
      { "@type": "LocationFeatureSpecification", name: "Complimentary Breakfast", value: true },
      { "@type": "LocationFeatureSpecification", name: "Parking", value: true },
      { "@type": "LocationFeatureSpecification", name: "24-Hour Front Desk", value: true },
      { "@type": "LocationFeatureSpecification", name: "Housekeeping", value: true },
      { "@type": "LocationFeatureSpecification", name: "Airport Transfer", value: true },
    ],
    checkinTime: "12:00",
    checkoutTime: "11:00",
    petsAllowed: false,
    sameAs: SITE_CONFIG.sameAs,
  };
}

export function organizationNode() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_CONFIG.name,
    url: SITE_URL,
    telephone: SITE_CONFIG.phonePrimary,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(SITE_CONFIG.brandLogo),
    },
    image: absoluteUrl(SITE_CONFIG.ogImage),
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE_CONFIG.address,
      addressLocality: SITE_CONFIG.locality,
      addressRegion: SITE_CONFIG.region,
      postalCode: SITE_CONFIG.postalCode,
      addressCountry: SITE_CONFIG.country,
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: SITE_CONFIG.phonePrimary,
      contactType: "customer service",
      areaServed: "IN",
      availableLanguage: "English",
    },
    sameAs: SITE_CONFIG.sameAs,
  };
}

export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_CONFIG.name,
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function breadcrumbNode(
  path: string,
  items: { name: string; path: string }[]
) {
  const url = absoluteUrl(path);
  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

