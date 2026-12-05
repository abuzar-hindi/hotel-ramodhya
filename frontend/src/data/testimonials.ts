export interface TestimonialItem {
  author: string;
  hotel: string;
  quote: string;
  rating: number;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    author: "Rajesh Sharma",
    hotel: "Hotel Ramodhya",
    quote:
      "I had a wonderful stay at Hotel Ramodhya during my visit to Ayodhya. The rooms were clean, comfortable, and well-maintained. The staff was courteous and always ready to help.",
    rating: 5,
  },
  {
    author: "Priya Verma",
    hotel: "Hotel Ramodhya",
    quote:
      "Hotel Ramodhya provided an excellent experience for my family. The rooms were spacious, the facilities were modern, and the environment was peaceful.",
    rating: 5,
  },
  {
    author: "Amit Patel",
    hotel: "Hotel Ramodhya",
    quote:
      "The hotel exceeded my expectations with its cleanliness, comfort, and professional staff. The convenient location and quality amenities made my trip to Ayodhya truly memorable.",
    rating: 5,
  },
];

