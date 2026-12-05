export interface GalleryImage {
  src: string;
  alt: string;
}

export const HOME_GALLERY_IMAGES: GalleryImage[] = [
  {
    src: "/images/uploads/s_4931/hotel_ramodhya_1__9774.webp",
    alt: "Hotel Ramodhya exterior elevation view in Ayodhya",
  },
  {
    src: "/images/uploads/s_4931/hotel_ramodhya_2__4455.webp",
    alt: "Hotel Ramodhya facade illuminated at night",
  },
  {
    src: "/images/uploads/s_4931/hotel_ramodhya_1__4126.webp",
    alt: "Hotel Ramodhya reception desk and lobby interior",
  },
  {
    src: "/images/uploads/s_4931/hotel_ramodhya_2__5508.webp",
    alt: "Hotel Ramodhya reception seating area",
  },
];

export const FULL_GALLERY_IMAGES: GalleryImage[] = [
  ...HOME_GALLERY_IMAGES,
  {
    src: "/images/uploads/s_4931/premium_deluxe_room_1__9294.webp",
    alt: "Premium Deluxe Room bed setup at Hotel Ramodhya",
  },
  {
    src: "/images/uploads/s_4931/premium_deluxe_room_3__9225.webp",
    alt: "Premium Deluxe Room seating corner at Hotel Ramodhya",
  },
  {
    src: "/images/uploads/s_4931/premium_deluxe_room_2__7906.webp",
    alt: "Premium Deluxe Room interior view at Hotel Ramodhya",
  },
  {
    src: "/images/uploads/s_4931/washroom_6__2080.webp",
    alt: "Private attached bathroom at Hotel Ramodhya",
  },
];

