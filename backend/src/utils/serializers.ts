import type { IAmenity } from "../models/Amenity.js";
import type { IAmenityCategory } from "../models/AmenityCategory.js";
import type { IAttraction } from "../models/Attraction.js";
import type { IBooking } from "../models/Booking.js";
import type { IEnquiry, ITariffSnapshot } from "../models/Enquiry.js";
import type { IRoomTariff } from "../models/RoomTariff.js";
import type { IRoomType } from "../models/RoomType.js";
import type { ISiteSettings } from "../models/SiteSettings.js";
import type { RoomAvailabilitySource } from "../services/availability.service.js";
import type { TariffLike } from "../services/tariff.service.js";
import { deriveBookingStayStatus } from "./dates.js";

export function serializeTariffSnapshot(
  snapshot?: ITariffSnapshot | null
) {
  if (!snapshot) return undefined;
  return {
    tariffId: snapshot.tariffId?.toString(),
    mealPlanCode: snapshot.mealPlanCode,
    mealPlanLabel: snapshot.mealPlanLabel,
    inclusions: snapshot.inclusions || [],
    nightlyRate: snapshot.nightlyRate,
    nights: snapshot.nights,
    estimatedTotal: snapshot.estimatedTotal,
    pricingBasis: snapshot.pricingBasis || "per_room_per_night",
  };
}

export function serializeRoomTariff(tariff: IRoomTariff | TariffLike) {
  return {
    id: tariff._id.toString(),
    roomTypeId: tariff.roomTypeId.toString(),
    mealPlanCode: tariff.mealPlanCode,
    label: tariff.label,
    inclusions: tariff.inclusions || [],
    nightlyRate: tariff.nightlyRate,
    validFrom: tariff.validFrom || null,
    validTo: tariff.validTo || null,
    isActive: tariff.isActive,
    isDefault: tariff.isDefault,
    sortOrder: tariff.sortOrder,
  };
}

export function serializePublicTariff(tariff: IRoomTariff | TariffLike) {
  return {
    id: tariff._id.toString(),
    mealPlanCode: tariff.mealPlanCode,
    label: tariff.label,
    inclusions: tariff.inclusions || [],
    nightlyRate: tariff.nightlyRate,
    validFrom: tariff.validFrom || null,
    validTo: tariff.validTo || null,
    isDefault: tariff.isDefault,
  };
}

export function serializeBooking(
  booking: IBooking,
  checkOutTime?: string | null,
  now: Date = new Date()
) {
  const { stayStatus, isEditable } = deriveBookingStayStatus(
    booking,
    checkOutTime,
    now
  );
  return {
    id: booking._id.toString(),
    reference: booking.reference,
    guestName: booking.guestName,
    phone: booking.phone,
    email: booking.email || "",
    roomTypeId: booking.roomTypeId.toString(),
    tariffSnapshot: serializeTariffSnapshot(booking.tariffSnapshot),
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    quantity: booking.quantity,
    adults: booking.adults,
    children: booking.children,
    status: booking.status,
    stayStatus,
    isEditable,
    source: booking.source,
    linkedEnquiryId: booking.linkedEnquiryId?.toString(),
    internalNotes: booking.internalNotes || "",
    createdAt: booking.createdAt.toISOString(),
    updatedAt: booking.updatedAt.toISOString(),
  };
}

export function serializeEnquiry(enquiry: IEnquiry) {
  return {
    id: enquiry._id.toString(),
    reference: enquiry.reference,
    guestName: enquiry.guestName,
    phone: enquiry.phone,
    email: enquiry.email || "",
    roomTypeId: enquiry.roomTypeId?.toString() || "",
    roomSlug: enquiry.roomSlug || "",
    preferredRoomName: enquiry.preferredRoomName || "",
    tariffSnapshot: serializeTariffSnapshot(enquiry.tariffSnapshot),
    checkIn: enquiry.checkIn,
    checkOut: enquiry.checkOut,
    adults: enquiry.adults,
    children: enquiry.children,
    specialRequests: enquiry.specialRequests || "",
    internalNotes: enquiry.internalNotes || "",
    status: enquiry.status,
    linkedBookingId: enquiry.linkedBookingId?.toString(),
    createdAt: enquiry.createdAt.toISOString(),
    updatedAt: enquiry.updatedAt.toISOString(),
  };
}

export function serializeAdminRoom(
  room: IRoomType | RoomAvailabilitySource,
  peakCommitment?: { peakBooked: number; peakDate: string | null },
  tariffs?: Array<IRoomTariff | TariffLike>
) {
  return {
    id: room._id.toString(),
    slug: room.slug,
    name: room.name,
    hotelName: room.hotelName,
    isPublished: room.isPublished,
    inventoryCount: room.inventoryCount,
    maxAdults: room.maxAdults,
    maxChildren: room.maxChildren,
    bedDetails: room.bedDetails,
    displayedRate: room.displayedRate,
    shortSummary: room.shortSummary,
    description: room.description,
    highlights: room.highlights,
    features: room.features,
    photos: room.photos.map((p) => ({
      url: p.url,
      publicId: p.publicId,
      alt: p.alt,
      label: p.label || "",
      width: p.width,
      height: p.height,
    })),
    sortOrder: room.sortOrder,
    peakBooked: peakCommitment?.peakBooked ?? 0,
    peakDate: peakCommitment?.peakDate ?? null,
    tariffs: tariffs ? tariffs.map(serializeRoomTariff) : undefined,
  };
}

export function serializeAmenityCategory(
  category: Pick<IAmenityCategory, "_id" | "name" | "sortOrder">,
  amenityCount?: number
) {
  return {
    id: category._id.toString(),
    name: category.name,
    sortOrder: category.sortOrder,
    ...(amenityCount !== undefined ? { amenityCount } : {}),
  };
}

export function serializeAmenity(
  amenity: IAmenity,
  categoryName?: string
) {
  return {
    id: amenity._id.toString(),
    name: amenity.name,
    description: amenity.description,
    categoryId: amenity.categoryId?.toString() || "",
    ...(categoryName !== undefined ? { categoryName } : {}),
    icon: {
      url: amenity.icon.url,
      publicId: amenity.icon.publicId,
      alt: amenity.icon.alt,
      width: amenity.icon.width,
      height: amenity.icon.height,
    },
    showOnHome: amenity.showOnHome,
    isVisible: amenity.isVisible,
    sortOrder: amenity.sortOrder,
  };
}

export function serializeAttraction(attraction: IAttraction) {
  return {
    id: attraction._id.toString(),
    title: attraction.title,
    placeName: attraction.placeName,
    mapDestination: attraction.mapDestination,
    mapUrl: attraction.mapUrl,
    roadDistanceKm:
      typeof attraction.roadDistanceKm === "number" &&
      Number.isFinite(attraction.roadDistanceKm)
        ? attraction.roadDistanceKm
        : null,
    subtitle: attraction.subtitle,
    image: attraction.image
      ? {
          url: attraction.image.url,
          publicId: attraction.image.publicId,
          alt: attraction.image.alt,
          width: attraction.image.width,
          height: attraction.image.height,
        }
      : null,
    isPublished: attraction.isPublished,
    showOnHome: attraction.showOnHome,
    sortOrder: attraction.sortOrder,
  };
}

export function serializeAdminSettings(settings: ISiteSettings) {
  return {
    hotelName: settings.hotelName,
    locality: settings.locality,
    shortAddress: settings.shortAddress,
    address: settings.address,
    phonePrimary: settings.phonePrimary,
    phoneSecondary: settings.phoneSecondary,
    email: settings.email,
    whatsappUrl: settings.whatsappUrl,
    directionsUrl: settings.directionsUrl,
    mapsEmbedUrl: settings.mapsEmbedUrl,
    priceRange: settings.priceRange,
    footerAbout: settings.footerAbout,
    checkInTime: settings.checkInTime,
    checkOutTime: settings.checkOutTime,
    earlyCheckInPolicy: settings.earlyCheckInPolicy,
    cancellationPolicy: settings.cancellationPolicy,
    heroSlides: [...settings.heroSlides].sort(
      (a, b) => a.sortOrder - b.sortOrder
    ),
    gallery: [...settings.gallery].sort((a, b) => a.sortOrder - b.sortOrder),
  };
}
