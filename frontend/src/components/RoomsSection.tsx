import Link from "next/link";
import RoomCard from "@/components/RoomCard";
import type { RoomItem } from "@/data/rooms";

interface RoomsSectionProps {
  rooms: RoomItem[];
  heading: string;
  subheading?: string;
  description?: string;
  variant?: "white" | "warm";
  headingAs?: "h2" | "h3";
}

export default function RoomsSection({
  rooms,
  heading,
  description,
  variant = "white",
  headingAs = "h2",
}: RoomsSectionProps) {
  const HeadingTag = headingAs;

  return (
    <section
      className={`section${variant === "warm" ? " section--warm" : " section--white"}`}
      aria-label={heading}
    >
      <div className="site-container">
        <div className="section-header section-header--split" data-aos="fade-down">
          <div>
            <HeadingTag className="section-title">{heading}</HeadingTag>
            {description ? <p className="section-subtitle">{description}</p> : null}
          </div>
          <Link href="/rooms" className="text-link">
            Check date availability{" "}
            <i className="fas fa-arrow-right" aria-hidden="true" />
          </Link>
        </div>

        <div className="rooms-list">
          {rooms.map((room) => (
            <RoomCard key={room.slug} room={room} />
          ))}
        </div>
      </div>
    </section>
  );
}
