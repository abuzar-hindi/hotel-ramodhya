export interface FaqItem {
  question: string;
  answerParts: Array<
    | { type: "text"; value: string }
    | { type: "link"; label: string; href: string }
  >;
}

export const FAQS: FaqItem[] = [
  {
    question: "What amenities does Hotel Ramodhya in Ayodhya offer for family stays?",
    answerParts: [
      {
        type: "text",
        value:
          "Hotel Ramodhya offers family-friendly accommodations with comfortable rooms, attached bathrooms, free WiFi, air conditioning, and 24-hour assistance. Families can enjoy a clean, safe, and welcoming environment throughout their stay. To explore more accommodation options, visit ",
      },
      { type: "link", label: "all room categories", href: "/rooms" },
      { type: "text", value: "." },
    ],
  },
  {
    question: "Does Hotel Ramodhya provide WiFi and business-friendly amenities?",
    answerParts: [
      {
        type: "text",
        value:
          "Yes, guests can enjoy complimentary high-speed WiFi throughout the property. Comfortable rooms, peaceful surroundings, and reliable connectivity make the hotel suitable for both leisure and business travelers visiting Ayodhya.",
      },
    ],
  },
  {
    question: "How conveniently is Hotel Ramodhya located for local sightseeing?",
    answerParts: [
      {
        type: "text",
        value:
          "Hotel Ramodhya enjoys a convenient location with easy access to Ayodhya's major temples, cultural landmarks, shopping areas, and transportation routes. Guests can comfortably explore the city's spiritual and historical attractions during their stay.",
      },
    ],
  },
  {
    question: "What safety and security amenities are available at Hotel Ramodhya?",
    answerParts: [
      {
        type: "text",
        value:
          "Guest safety is a priority at Hotel Ramodhya. The property is equipped with CCTV surveillance, secure premises, and attentive staff to ensure a comfortable and worry-free stay for families, solo travelers, and groups.",
      },
    ],
  },
  {
    question: "Which room amenities are included at Hotel Ramodhya?",
    answerParts: [
      {
        type: "text",
        value:
          "Rooms feature air conditioning, comfortable bedding, LED television, attached private bathrooms, hot and cold water supply, complimentary WiFi, drinking water, and daily housekeeping services for a pleasant stay experience.",
      },
    ],
  },
  {
    question: "Does Hotel Ramodhya offer early check-in assistance?",
    answerParts: [
      {
        type: "text",
        value:
          "Early check-in requests may be accommodated based on room availability. The front desk team strives to provide a smooth arrival experience and assists guests with check-in procedures whenever possible.",
      },
    ],
  },
  {
    question: "When can guests access hotel amenities during their stay?",
    answerParts: [
      {
        type: "text",
        value:
          "Many hotel services, including front desk assistance, WiFi access, and security support, are available throughout the day. Housekeeping services operate regularly to maintain cleanliness and guest comfort.",
      },
    ],
  },
  {
    question: "How can guests request additional amenities or assistance?",
    answerParts: [
      {
        type: "text",
        value:
          "Guests can contact the reception team for extra bedding, additional toiletries, local travel information, or other special requests. Our staff is always ready to assist. For more information, visit the ",
      },
      { type: "link", label: "contact page", href: "/contactus" },
      { type: "text", value: "." },
    ],
  },
];

