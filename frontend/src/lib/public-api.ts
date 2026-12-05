import { ALL_AMENITIES, HOME_AMENITIES, type AmenityItem } from "@/data/amenities";
import { FAQS, type FaqItem } from "@/data/faqs";
import { FULL_GALLERY_IMAGES, HOME_GALLERY_IMAGES, type GalleryImage } from "@/data/gallery";
import { HOME_HERO_SLIDES, ROOMS, type HeroSlide, type RoomItem } from "@/data/rooms";
import { SITE_CONFIG } from "@/data/site";

export interface PublicSiteSettings {
  name: string;
  locality: string;
  shortAddress: string;
  address: string;
  phonePrimary: string;
  phoneSecondary: string;
  email: string;
  whatsappUrl: string;
  directionsUrl: string;
  mapsEmbedUrl: string;
  priceRange: string;
  footerAbout: string;
  checkInTime: string;
  checkOutTime: string;
  earlyCheckInPolicy: string;
  cancellationPolicy: string;
  logo: string;
  brandLogo: string;
  ogImage: string;
  legalTagline: string;
  poweredByUrl: string;
  region: string;
  postalCode: string;
  country: string;
  geo: {
    latitude: string;
    longitude: string;
  };
  sameAs: readonly string[];
  heroSlides: HeroSlide[];
  homeGallery: GalleryImage[];
  fullGallery: GalleryImage[];
  faqs: FaqItem[];
}

export interface PublicBootstrapData {
  rooms: RoomItem[];
  homeAmenities: AmenityItem[];
  allAmenities: AmenityItem[];
  settings: PublicSiteSettings;
}

export function getPublicApiBaseUrl(): string {
  const serverUrl = process.env.BACKEND_API_URL?.trim();
  const publicUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  return (serverUrl || publicUrl || "http://localhost:4000").replace(
    /\/+$/,
    ""
  );
}

interface BackendRoomDto {
  slug: string;
  name: string;
  hotelName?: string;
  maxAdults?: number;
  maxChildren?: number;
  bedDetails?: string;
  displayedRate?: number;
  cardImage?: string;
  cardImageAlt?: string;
  breadcrumbImage?: string;
  bookingUrl?: string;
  shortSummary?: string;
  description?: string;
  highlights?: string[];
  features?: string[];
  galleryImages?: { src: string; alt: string }[];
  seo?: RoomItem["seo"];
}

interface BackendAmenityDto {
  id: string;
  name: string;
  description?: string;
  icon: string;
  showOnHome: boolean;
}

interface BackendSettingsDto {
  hotelName?: string;
  locality?: string;
  shortAddress?: string;
  address?: string;
  phonePrimary?: string;
  phoneSecondary?: string;
  email?: string;
  whatsappUrl?: string;
  directionsUrl?: string;
  mapsEmbedUrl?: string;
  priceRange?: string;
  footerAbout?: string;
  checkInTime?: string;
  checkOutTime?: string;
  earlyCheckInPolicy?: string;
  cancellationPolicy?: string;
  heroSlides?: HeroSlide[];
  gallery?: Array<{ src: string; alt: string; showOnHome?: boolean }>;
  faqs?: Array<{ question: string; answer: string }>;
}

function mapRoomDto(dto: BackendRoomDto): RoomItem {
  const fallback = ROOMS.find((r) => r.slug === dto.slug) || ROOMS[0];
  return {
    slug: dto.slug,
    name: dto.name,
    hotelName: dto.hotelName || SITE_CONFIG.name,
    maxAdults: dto.maxAdults ?? fallback?.maxAdults ?? 2,
    maxChildren: dto.maxChildren ?? fallback?.maxChildren ?? 1,
    bedDetails: dto.bedDetails || fallback?.bedDetails || "Double / King Bed",
    displayedRate: dto.displayedRate ?? fallback?.displayedRate ?? 2400,
    cardImage:
      dto.cardImage ||
      dto.galleryImages?.[0]?.src ||
      fallback?.cardImage ||
      "/images/uploads/s_4931/premium_deluxe_room_1__3621.webp",
    cardImageAlt: dto.cardImageAlt || dto.name,
    breadcrumbImage:
      dto.breadcrumbImage ||
      dto.cardImage ||
      fallback?.breadcrumbImage ||
      "/images/uploads/s_4931/831_premium_deluxe_room_3_.webp",
    bookingUrl: dto.bookingUrl || SITE_CONFIG.bookingUrl,
    shortSummary: dto.shortSummary || dto.description || "",
    description: dto.description || dto.shortSummary || "",
    highlights:
      dto.highlights && dto.highlights.length > 0
        ? dto.highlights
        : (dto.features || []).slice(0, 4),
    features: dto.features || [],
    galleryImages:
      dto.galleryImages && dto.galleryImages.length > 0
        ? dto.galleryImages
        : [
            {
              src:
                dto.cardImage ||
                fallback?.cardImage ||
                "/images/uploads/s_4931/premium_deluxe_room_1__3621.webp",
              alt: dto.name,
            },
          ],
    seo: dto.seo || {
      title: `${dto.name} | ${SITE_CONFIG.name}`,
      description: dto.shortSummary || dto.description || "",
      keywords: `${dto.name}, Hotel Ramodhya, Ayodhya`,
      ogTitle: `${dto.name} | ${SITE_CONFIG.name}`,
      ogDescription: dto.shortSummary || "",
      h1: dto.name,
      h2: "Comfortable Stay on Ram Path, Ayodhya",
    },
  };
}

function getFallbackSettings(): PublicSiteSettings {
  return {
    name: SITE_CONFIG.name,
    locality: SITE_CONFIG.locality,
    shortAddress: SITE_CONFIG.shortAddress,
    address: SITE_CONFIG.address,
    phonePrimary: SITE_CONFIG.phonePrimary,
    phoneSecondary: SITE_CONFIG.phoneSecondary,
    email: SITE_CONFIG.email,
    whatsappUrl: SITE_CONFIG.whatsappUrl,
    directionsUrl: SITE_CONFIG.directionsUrl,
    mapsEmbedUrl: SITE_CONFIG.mapsEmbedUrl,
    priceRange: SITE_CONFIG.priceRange,
    footerAbout: SITE_CONFIG.footerAbout,
    checkInTime: SITE_CONFIG.checkInTime,
    checkOutTime: SITE_CONFIG.checkOutTime,
    earlyCheckInPolicy:
      "Early check-in and late check-out are subject to room availability; valid government-issued photo ID proof is mandatory for all guests at check-in.",
    cancellationPolicy:
      "Free cancellation window and refund terms apply as per our Refund Policy.",
    logo: SITE_CONFIG.logo,
    brandLogo: SITE_CONFIG.brandLogo,
    ogImage: SITE_CONFIG.ogImage,
    legalTagline: SITE_CONFIG.legalTagline,
    poweredByUrl: SITE_CONFIG.poweredByUrl,
    region: SITE_CONFIG.region,
    postalCode: SITE_CONFIG.postalCode,
    country: SITE_CONFIG.country,
    geo: SITE_CONFIG.geo,
    sameAs: SITE_CONFIG.sameAs,
    heroSlides: HOME_HERO_SLIDES,
    homeGallery: HOME_GALLERY_IMAGES,
    fullGallery: FULL_GALLERY_IMAGES,
    faqs: FAQS,
  };
}

function mapSettingsDto(dto: BackendSettingsDto | null): PublicSiteSettings {
  const base = getFallbackSettings();
  if (!dto) return base;

  const fullGallery: GalleryImage[] =
    dto.gallery && dto.gallery.length > 0
      ? dto.gallery.map((g) => ({ src: g.src, alt: g.alt }))
      : base.fullGallery;

  const homeGalleryFiltered =
    dto.gallery && dto.gallery.length > 0
      ? dto.gallery
          .filter((g) => g.showOnHome)
          .map((g) => ({ src: g.src, alt: g.alt }))
      : [];

  const homeGallery =
    homeGalleryFiltered.length > 0
      ? homeGalleryFiltered
      : fullGallery.slice(0, 4);

  const faqs: FaqItem[] =
    dto.faqs && dto.faqs.length > 0
      ? dto.faqs.map((f) => ({
          question: f.question,
          answerParts: [{ type: "text", value: f.answer }],
        }))
      : base.faqs;

  return {
    ...base,
    name: dto.hotelName || base.name,
    locality: dto.locality || base.locality,
    shortAddress: dto.shortAddress || base.shortAddress,
    address: dto.address || base.address,
    phonePrimary: dto.phonePrimary || base.phonePrimary,
    phoneSecondary: dto.phoneSecondary || base.phoneSecondary,
    email: dto.email || base.email,
    whatsappUrl: dto.whatsappUrl || base.whatsappUrl,
    directionsUrl: dto.directionsUrl || base.directionsUrl,
    mapsEmbedUrl: dto.mapsEmbedUrl || base.mapsEmbedUrl,
    priceRange: dto.priceRange || base.priceRange,
    footerAbout: dto.footerAbout || base.footerAbout,
    checkInTime: dto.checkInTime || base.checkInTime,
    checkOutTime: dto.checkOutTime || base.checkOutTime,
    earlyCheckInPolicy: dto.earlyCheckInPolicy || base.earlyCheckInPolicy,
    cancellationPolicy: dto.cancellationPolicy || base.cancellationPolicy,
    heroSlides:
      dto.heroSlides && dto.heroSlides.length > 0
        ? dto.heroSlides
        : base.heroSlides,
    homeGallery,
    fullGallery,
    faqs,
  };
}

async function fetchJson<T>(path: string): Promise<T | null> {
  const baseUrl = getPublicApiBaseUrl();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(`${baseUrl}${path}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchPublicBootstrap(): Promise<PublicBootstrapData> {
  const data = await fetchJson<{
    rooms?: BackendRoomDto[];
    amenities?: BackendAmenityDto[];
    settings?: BackendSettingsDto | null;
  }>("/api/public/bootstrap");

  if (!data) {
    return {
      rooms: ROOMS,
      homeAmenities: HOME_AMENITIES,
      allAmenities: ALL_AMENITIES,
      settings: getFallbackSettings(),
    };
  }

  const rooms = data.rooms ? data.rooms.map(mapRoomDto) : ROOMS;
  const allAmenities: AmenityItem[] = data.amenities
    ? data.amenities.map((a) => ({ name: a.name, icon: a.icon }))
    : ALL_AMENITIES;
  const homeFiltered = data.amenities
    ? data.amenities
        .filter((a) => a.showOnHome)
        .map((a) => ({ name: a.name, icon: a.icon }))
    : [];
  const homeAmenities =
    homeFiltered.length > 0 ? homeFiltered : allAmenities.slice(0, 5);

  return {
    rooms,
    homeAmenities,
    allAmenities,
    settings: mapSettingsDto(data.settings ?? null),
  };
}

export async function fetchPublicRoomBySlug(
  slug: string
): Promise<RoomItem | null> {
  const data = await fetchJson<{ room?: BackendRoomDto }>(
    `/api/public/rooms/${encodeURIComponent(slug)}`
  );
  if (data?.room) {
    return mapRoomDto(data.room);
  }
  return null;
}
