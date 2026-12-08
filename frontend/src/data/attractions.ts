export interface AttractionItem {
  id?: string;
  title: string;
  placeName: string;
  mapDestination?: string;
  roadDistanceKm?: number | null;
  subtitle: string;
  image: string;
  alt: string;
  mapUrl: string;
  showOnHome?: boolean;
}

export function getAttractionDirectionsUrl(
  item: AttractionItem,
  hotelOrigin = "Hotel Ramodhya, 26.7747737, 82.1804063"
): string {
  const query = new URLSearchParams({
    api: "1",
    origin: hotelOrigin,
    destination: item.mapDestination || item.placeName || item.title,
  });
  return `https://www.google.com/maps/dir/?${query.toString()}`;
}

export const ATTRACTIONS: AttractionItem[] = [
  {
    title: "Shri Ram Mandir",
    placeName: "Shri Ram Janmabhoomi Mandir, Ayodhya",
    subtitle: "Ram Path, Ayodhya",
    image: "/images/uploads/s_4931/801.jpg",
    alt: "Shri Ram Mandir in Ayodhya Pictures",
    mapUrl: "https://maps.app.goo.gl/ue2ATTjegwYqdUy56",
    showOnHome: true,
  },
  {
    title: "Hanuman Garhi",
    placeName: "Hanuman Garhi, Ayodhya",
    subtitle: "Ram Path, Ayodhya",
    image: "/images/uploads/s_4931/5282.jpeg",
    alt: "Hanuman Garhi in Ayodhya Pictures",
    mapUrl: "https://maps.app.goo.gl/FWnkb35DSQwXZy9dA",
    showOnHome: true,
  },
  {
    title: "Kanak Bhawan",
    placeName: "Kanak Bhawan, Ayodhya",
    subtitle: "Ram Path, Ayodhya",
    image: "/images/uploads/s_4931/2283.jfif",
    alt: "Kanak Bhawan in Ayodhya Pictures",
    mapUrl: "https://maps.app.goo.gl/qnUK3WRrLSFcyT489",
    showOnHome: true,
  },
  {
    title: "Dashrath Mahal",
    placeName: "Dashrath Mahal, Ayodhya",
    subtitle: "Ram Path, Ayodhya",
    image: "/images/uploads/s_4931/4304.jpg",
    alt: "Dashrath Mahal in Ayodhya Pictures",
    mapUrl: "https://maps.app.goo.gl/275cYk9q573D1K4BA",
  },
  {
    title: "Saryu River & Saryu Ghat",
    placeName: "Saryu Ghat, Ayodhya",
    subtitle: "Ram Path, Ayodhya",
    image: "/images/uploads/s_4931/1165.jpg",
    alt: "Saryu River & Saryu Ghat in Ayodhya Pictures",
    mapUrl: "https://maps.app.goo.gl/vVH6vRo6hp5jQhvH8",
  },
  {
    title: "Ram Ki Paidi",
    placeName: "Ram Ki Paidi, Ayodhya",
    subtitle: "Ram Path, Ayodhya",
    image: "/images/uploads/s_4931/1966.jfif",
    alt: "Ram Ki Paidi in Ayodhya Pictures",
    mapUrl: "https://maps.app.goo.gl/Gyu74WmrEhsUy1xU8",
  },
  {
    title: "Nageshwarnath Temple",
    placeName: "Nageshwarnath Temple, Ayodhya",
    subtitle: "Ram Path, Ayodhya",
    image: "/images/uploads/s_4931/1207.png",
    alt: "Nageshwarnath Temple in Ayodhya Pictures",
    mapUrl: "https://maps.app.goo.gl/xxDoaeM9cZZVHDeN8",
  },
  {
    title: "Tulsi Smarak Bhawan",
    placeName: "Tulsi Smarak Bhawan, Ayodhya",
    subtitle: "Ram Path, Ayodhya",
    image: "/images/uploads/s_4931/1408.jpg",
    alt: "Tulsi Smarak Bhawan in Ayodhya Pictures",
    mapUrl: "https://maps.app.goo.gl/Weik4ULEczfWiFCi6",
  },
  {
    title: "Guptar Ghat",
    placeName: "Guptar Ghat, Ayodhya",
    subtitle: "Ram Path, Ayodhya",
    image: "/images/uploads/s_4931/7729.jfif",
    alt: "Guptar Ghat in Ayodhya Pictures",
    mapUrl: "https://maps.app.goo.gl/jXX9QcUPocWF6Aho7",
  },
  {
    title: "Ayodhya Dham Railway Station",
    placeName: "Ayodhya Dham Junction Railway Station",
    subtitle: "Ram Path, Ayodhya",
    image: "/images/uploads/s_4931/18110.jpg",
    alt: "Ayodhya Dham Railway Station in Ayodhya Pictures",
    mapUrl: "https://maps.app.goo.gl/mN2P4j4p1Vo8N5BfA",
  },
  {
    title: "Maharishi Valmiki International Airport",
    placeName: "Maharishi Valmiki International Airport, Ayodhya",
    subtitle: "Ram Path, Ayodhya",
    image: "/images/uploads/s_4931/93311.webp",
    alt: "Maharishi Valmiki International Airport in Ayodhya Pictures",
    mapUrl: "https://maps.app.goo.gl/NULKFD6cqmN7vgQM6",
  },
];

