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
  path: "/privacy-policy",
  title: "Privacy Policy | Hotel Ramodhya on Ram Path, Ayodhya",
  description:
    "Read the Privacy Policy of Hotel Ramodhya, Ram Path, Ayodhya — how guest contact, reservation, and website information is collected and protected.",
  keywords:
    "Hotel Ramodhya privacy policy, guest data privacy Ayodhya hotel, Hotel Ramodhya policies",
  ogTitle: "Privacy Policy | Hotel Ramodhya, Ayodhya",
  ogDescription:
    "How Hotel Ramodhya handles and protects guest contact and reservation details.",
});

export default function PrivacyPolicyPage() {
  const pageUrl = absoluteUrl("/privacy-policy");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: "Privacy Policy | Hotel Ramodhya",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#hotel` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
      },
      breadcrumbNode("/privacy-policy", [
        { name: "Home", path: "/" },
        { name: "Privacy Policy", path: "/privacy-policy" },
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
        title="Privacy policy"
        subtitle="How guest and booking information is safeguarded at Hotel Ramodhya"
      />

      <main id="main-content" className="section section--white">
        <div className="site-container prose-container">
          <article className="prose-card" data-aos="fade-up">
            <h2>Privacy Policy</h2>
            <p>
              At Hotel Ramodhya, we are committed to protecting the privacy and
              security of our guests, visitors, and website users. This Privacy
              Policy describes how we collect, use, store, and safeguard your
              personal information when you visit our website, make a
              reservation, contact us, or use our hospitality services.
            </p>

            <h2>Who We Are</h2>
            <p>
              <strong>Hotel Ramodhya</strong>
              <br />
              Proprietor: Smt. Shakti Jaiswal
              <br />
              Behind Tiles Studio, 5/5/7C/4 Jalpa Colony, Rampath
              <br />
              Ayodhya, Uttar Pradesh – 224001, India
              <br />
              GSTIN: 09AEUPJ8182Q2Z7
              <br />
              PAN: AEUPJ8182Q
              <br />
              Phone: +91 9196292606, 05278-428647
              <br />
              Email: ramodhyafzd@gmail.com
            </p>

            <h2>Information We Collect</h2>
            <p>To provide our services efficiently, we may collect:</p>
            <ul>
              <li>Name and contact details</li>
              <li>Email address and phone number</li>
              <li>Residential or billing address</li>
              <li>Reservation and booking information</li>
              <li>Check-in and check-out details</li>
              <li>
                Government-issued identification documents, where required by
                law
              </li>
              <li>Payment-related information</li>
              <li>Guest preferences and special requests</li>
              <li>Information submitted through booking enquiries</li>
              <li>
                Technical information such as IP address, browser type, device
                information, and cookies
              </li>
            </ul>

            <h2>How We Use Your Information</h2>
            <ul>
              <li>Confirm and manage hotel reservations</li>
              <li>Provide accommodation and guest services</li>
              <li>Process payments and generate invoices</li>
              <li>Verify guest identity during check-in</li>
              <li>Respond to customer inquiries and support requests</li>
              <li>Improve our services and website experience</li>
              <li>Comply with applicable legal and regulatory requirements</li>
              <li>
                Protect against fraud, misuse, and unauthorized activities
              </li>
            </ul>

            <h2>Information Sharing</h2>
            <p>
              We respect your privacy and do not sell, rent, or trade your
              personal information. Information may be shared only when
              necessary with:
            </p>
            <ul>
              <li>Payment processing service providers</li>
              <li>Reservation and booking partners</li>
              <li>Website hosting and technology service providers</li>
              <li>
                Government authorities or law enforcement agencies when legally
                required
              </li>
              <li>Professional advisors, auditors, or legal representatives</li>
            </ul>

            <h2>Data Security &amp; Retention</h2>
            <p>
              We maintain appropriate administrative, technical, and physical
              safeguards to protect your personal information. Personal
              information is retained only for as long as necessary to fulfill
              operational, legal, regulatory, and business requirements.
            </p>

            <h2>Your Rights &amp; Contact</h2>
            <p>
              Subject to applicable laws, you may request access to, correction
              of, or deletion of your personal information where legally
              permitted. Please reach us at{" "}
              <a href="mailto:ramodhyafzd@gmail.com">ramodhyafzd@gmail.com</a> or{" "}
              <a href="tel:+919196292606">+91 9196292606</a>.
            </p>
          </article>
        </div>
      </main>
    </>
  );
}
