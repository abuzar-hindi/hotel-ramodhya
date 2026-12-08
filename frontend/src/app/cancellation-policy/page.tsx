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
  path: "/cancellation-policy",
  title: "Cancellation & Refund Policy | Hotel Ramodhya on Ram Path, Ayodhya",
  description:
    "Read the cancellation timeline and refund eligibility rules for reservations at Hotel Ramodhya on Ram Path, Ayodhya.",
  keywords:
    "Hotel Ramodhya refund policy, Ayodhya hotel cancellation policy, refundable booking terms",
  ogTitle: "Cancellation & Refund Policy | Hotel Ramodhya, Ayodhya",
  ogDescription:
    "Clear cancellation windows and refund eligibility tiers for stays at Hotel Ramodhya.",
});

export default function RefundPolicyPage() {
  const pageUrl = absoluteUrl("/cancellation-policy");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: "Refund Policy | Hotel Ramodhya",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#hotel` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
      },
      breadcrumbNode("/cancellation-policy", [
        { name: "Home", path: "/" },
        { name: "Cancellation Policy", path: "/cancellation-policy" },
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
        title="Cancellation & refund policy"
        subtitle="Transparent cancellation windows and refund guidelines at Hotel Ramodhya"
      />

      <main id="main-content" className="section section--white">
        <div className="site-container prose-container">
          <article className="prose-card" data-aos="fade-up">
            <h2>Cancellation Policy</h2>
            <p>
              Cancellation requests must be made in advance through phone or
              email.
            </p>
            <ul>
              <li>
                Free cancellation (if applicable) is allowed up to 7 days before
                check-in time, subject to booking type.
              </li>
              <li>
                Cancellations made after the free cancellation period may incur
                one night charge or a cancellation fee, depending on the booking.
              </li>
              <li>
                In case of no-show (guest does not arrive), the booking amount
                may be fully or partially charged.
              </li>
              <li>
                Refunds, if applicable, will be processed through the original
                payment method within a reasonable time period.
              </li>
              <li>
                Non-refundable bookings are not eligible for any refund under any
                circumstances.
              </li>
            </ul>

            <h2>Cancellation Policy</h2>
            <p>
              Refunds, if applicable, will be processed through the original
              payment method within a reasonable time period.
            </p>
            <ul>
              <li>
                Cancellation made 25 days or more before the check-in date will
                be eligible for a 100% refund.
              </li>
              <li>
                Cancellation made between 15 to 24 days before the check-in date
                will be eligible for a 70% refund.
              </li>
              <li>
                Cancellation made between 7 to 14 days before the check-in date
                will be eligible for a 50% refund.
              </li>
              <li>
                Cancellations made less than 7 days before the check-in date or
                no-show bookings may not be eligible for any refund, or may incur
                applicable charges as per booking terms.
              </li>
            </ul>
          </article>
        </div>
      </main>
    </>
  );
}
