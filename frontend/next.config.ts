import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  async redirects() {
    const legacyHtmlSlugs = [
      "about",
      "rooms",
      "hotel-ramodhya-premium-deluxe-room",
      "amenities",
      "gallery",
      "attractions",
      "blogs",
      "faqs",
      "contactus",
      "privacy-policy",
      "terms-and-conditions",
      "cancellation-policy",
      "smart-hotel-booking-tips-for-a-comfortable-ayodhya-stay-experience",
      "hotel-location-tips-for-a-smoother-ayodhya-travel-experience",
      "comfortable-hotel-stay-tips-after-a-long-journey-to-ayodhya",
      "how-to-choose-the-right-hotel-room-for-your-ayodhya-trip",
      "benefits-of-staying-near-major-attractions-in-ayodhya-during-your-trip",
    ];

    return [
      {
        source: "/index.html",
        destination: "/",
        permanent: true,
      },
      ...legacyHtmlSlugs.map((slug) => ({
        source: `/${slug}.html`,
        destination: `/${slug}`,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
