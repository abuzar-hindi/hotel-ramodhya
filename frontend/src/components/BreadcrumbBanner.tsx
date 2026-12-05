import Image from "next/image";

export interface BreadcrumbTrailItem {
  label: string;
  href?: string;
  title?: string;
  ariaLabel?: string;
  icon?: "home" | "star";
}

interface BreadcrumbBannerProps {
  title: string;
  subtitle?: string;
  backgroundImage?: string;
  showImage?: boolean;
  headingAs?: "h1" | "h2";
}

export default function BreadcrumbBanner({
  title,
  subtitle,
  backgroundImage,
  showImage = false,
  headingAs = "h1",
}: BreadcrumbBannerProps) {
  const HeadingTag = headingAs;
  const hasPhoto = Boolean(showImage && backgroundImage);

  return (
    <section
      className={`page-intro${hasPhoto ? "" : " page-intro--compact"}`}
      aria-label={title}
    >
      <div className="site-container">
        <div className={hasPhoto ? "page-intro__grid" : undefined}>
          <div>
            <HeadingTag className="page-intro__title">{title}</HeadingTag>
            {subtitle ? <p className="page-intro__subtitle">{subtitle}</p> : null}
          </div>

          {hasPhoto && backgroundImage ? (
            <div className="page-intro__media">
              <Image
                src={backgroundImage}
                alt={title}
                width={840}
                height={525}
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="page-intro__img"
              />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
