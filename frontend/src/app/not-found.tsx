import Link from "next/link";
import BreadcrumbBanner from "@/components/BreadcrumbBanner";

export default function NotFound() {
  return (
    <>
      <BreadcrumbBanner
        title="Page not found"
        subtitle="Hotel Ramodhya · Ram Path, Ayodhya"
        headingAs="h2"
      />

      <main id="main-content" className="not-found-section section--white">
        <div className="site-container">
          <div className="not-found-card" data-aos="fade-up">
            <div className="not-found-card__code">Error 404</div>
            <h1>We could not find that page</h1>
            <p>
              The page you are looking for might have been moved, renamed, or is
              temporarily unavailable. You can return home or check room
              availability directly.
            </p>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <Link href="/" className="btn btn-primary">
                Back to home
              </Link>
              <Link href="/rooms" className="btn btn-outline">
                Check availability
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
