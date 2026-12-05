import type { Metadata } from "next";
import BreadcrumbBanner from "@/components/BreadcrumbBanner";
import JsonLd from "@/components/JsonLd";
import { SITE_URL } from "@/data/site";
import {
  absoluteUrl,
  breadcrumbNode,
  buildMetadata,
  hotelNode,
  organizationNode,
  websiteNode,
} from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  path: "/terms-and-conditions",
  title: "Terms & Conditions | Hotel Ramodhya on Ram Path, Ayodhya",
  description:
    "Review check-in timings, ID requirements, payment terms, and guest guidelines for stays at Hotel Ramodhya on Ram Path, Ayodhya.",
  keywords:
    "Hotel Ramodhya terms and conditions, Ayodhya hotel check-in rules, reservation guidelines Ram Path",
  ogTitle: "Terms & Conditions | Hotel Ramodhya, Ayodhya",
  ogDescription:
    "Reservation rules, check-in/check-out hours, and stay guidelines at Hotel Ramodhya.",
});

export default function TermsAndConditionsPage() {
  const pageUrl = absoluteUrl("/terms-and-conditions");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: "Terms and Conditions | Hotel Ramodhya",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#hotel` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
      },
      breadcrumbNode("/terms-and-conditions", [
        { name: "Home", path: "/" },
        { name: "Terms and Conditions", path: "/terms-and-conditions" },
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
        title="Terms & conditions"
        subtitle="Reservation guidelines, check-in rules, and guest policies at Hotel Ramodhya"
      />

      <main id="main-content" className="section section--white">
        <div className="site-container prose-container">
          <article className="prose-card" data-aos="fade-up">
            <h2>Terms and Conditions</h2>
            <p>
              Welcome to Hotel Ramodhya. By accessing our website, making a
              reservation, or using our services, you agree to the following
              Terms &amp; Conditions. Please read them carefully before using
              our website or staying at our hotel.
            </p>

            <h2>1. General</h2>
            <p>
              These Terms &amp; Conditions apply to all guests, visitors, and
              users of Hotel Ramodhya&apos;s website and services.
            </p>

            <h2>2. Reservations and Bookings</h2>
            <ul>
              <li>All bookings are subject to room availability and confirmation.</li>
              <li>
                Guests must provide accurate details while making reservations.
              </li>
              <li>
                The hotel reserves the right to cancel any booking if incorrect,
                incomplete, or misleading information is provided.
              </li>
              <li>
                Booking confirmations may be required during check-in.
              </li>
            </ul>

            <h2>3. Check-In and Check-Out</h2>
            <ul>
              <li>
                <strong>Check-In Time:</strong> 12:00 PM (Noon)
              </li>
              <li>
                <strong>Check-Out Time:</strong> 10:00 AM
              </li>
              <li>
                Early check-in and late check-out are subject to availability;
                additional charges may apply.
              </li>
              <li>
                Valid government-issued photo ID proof is mandatory for all
                guests at check-in.
              </li>
            </ul>

            <h2>4. Payment Policy</h2>
            <ul>
              <li>
                Advance payment or full payment may be required depending on the
                booking type.
              </li>
              <li>
                Accepted payment methods include cash, UPI, bank transfer, and
                other approved payment modes.
              </li>
              <li>
                GST and applicable taxes will be charged as per government
                regulations.
              </li>
              <li>All dues must be cleared before check-out.</li>
            </ul>

            <h2>5. Guest Responsibilities &amp; Prohibited Activities</h2>
            <p>
              Guests are expected to respect hotel staff, fellow guests, and
              property. Illegal activities, banned substances, excessive noise,
              or property damage are strictly prohibited and may result in
              termination of stay without refund and repair/replacement billing.
            </p>

            <h2>6. Liability, Privacy &amp; Updates</h2>
            <p>
              Hotel Ramodhya is not responsible for loss, theft, or damage to
              personal belongings during stays. Use of our services is also
              governed by our Privacy Policy. These terms may be updated as
              needed; continued use constitutes acceptance of revised terms.
            </p>
          </article>
        </div>
      </main>
    </>
  );
}
