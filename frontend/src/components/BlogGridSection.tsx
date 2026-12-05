import Link from "next/link";
import Image from "next/image";
import type { BlogArticle } from "@/data/blogs";

interface BlogGridSectionProps {
  articles: BlogArticle[];
  heading: string;
  description?: string;
  variant?: "white" | "warm";
  headingAs?: "h2" | "h3";
}

export default function BlogGridSection({
  articles,
  heading,
  description,
  variant = "white",
  headingAs = "h2",
}: BlogGridSectionProps) {
  const HeadingTag = headingAs;

  return (
    <section
      className={`section${variant === "warm" ? " section--warm" : " section--white"}`}
      aria-label="Hotel travel guides and blog articles"
    >
      <div className="site-container">
        <div className="section-header" data-aos="fade-down">
          <HeadingTag className="section-title">{heading}</HeadingTag>
          {description ? <p className="section-subtitle">{description}</p> : null}
        </div>

        <div className="blog-grid" data-aos="fade-up">
          {articles.map((article) => (
            <article key={article.slug} className="blog-card">
              <Link href={`/${article.slug}`} className="blog-card__link">
                <div className="blog-card__media">
                  <Image
                    src={article.cardImage}
                    alt={article.cardImageAlt}
                    title={article.cardImageAlt}
                    width={540}
                    height={340}
                    sizes="(max-width: 767px) 100vw, 480px"
                    className="blog-card__img"
                  />
                </div>
                <div className="blog-card__body">
                  <h3 className="blog-card__title">{article.cardTitle}</h3>
                  <span className="blog-card__read">
                    Read Article <i className="fas fa-arrow-right" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
