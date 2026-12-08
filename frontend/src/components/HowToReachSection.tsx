import { SITE_CONFIG } from "@/data/site";

const travelModes = [
  {
    title: "By Air",
    description: "Maharishi Valmiki International Airport, Ayodhya.",
    icon: "fas fa-plane",
    style: "how-to-reach__card--champagne",
  },
  {
    title: "By Road",
    description: "Directions from Lucknow, Varanasi and Prayagraj.",
    icon: "fas fa-car",
    style: "how-to-reach__card--outline",
  },
  {
    title: "By Train",
    description: "Ayodhya Dham Junction and Ayodhya Cantt.",
    icon: "fas fa-train",
    style: "how-to-reach__card--bronze",
  },
];

export default function HowToReachSection({
  directionsUrl = SITE_CONFIG.directionsUrl,
}: {
  directionsUrl?: string;
}) {
  return (
    <section className="section section--warm" aria-label="How to reach Hotel Ramodhya">
      <div className="site-container">
        <div className="section-header section-header--center">
          <h2 className="section-title">How to Reach</h2>
          <div className="section-rule" />
          <p className="section-subtitle">
            Find convenient air, road and rail connections to Ayodhya.
          </p>
        </div>
        <div className="how-to-reach__grid">
          {travelModes.map((mode) => (
            <article
              className={`how-to-reach__card ${mode.style}`}
              key={mode.title}
            >
              <i className={`${mode.icon} how-to-reach__icon`} aria-hidden="true" />
              <h3>{mode.title}</h3>
              <p>{mode.description}</p>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="how-to-reach__link"
              >
                Get directions <i className="fas fa-arrow-right" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
