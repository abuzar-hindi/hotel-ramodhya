import mongoose, { Schema, type Document } from "mongoose";

export interface IHeroSlideItem {
  id: string;
  url: string;
  publicId?: string;
  alt: string;
  title: string;
  subtitle: string;
  sortOrder: number;
}

export interface IGalleryPhotoItem {
  id: string;
  url: string;
  publicId?: string;
  alt: string;
  showOnHome: boolean;
  sortOrder: number;
}

export interface ISiteSettings extends Document {
  key: string;
  hotelName: string;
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
  heroSlides: IHeroSlideItem[];
  gallery: IGalleryPhotoItem[];
  createdAt: Date;
  updatedAt: Date;
}

const heroSlideSchema = new Schema<IHeroSlideItem>(
  {
    id: { type: String, required: true },
    url: { type: String, required: true },
    publicId: { type: String },
    alt: { type: String, default: "" },
    title: { type: String, default: "" },
    subtitle: { type: String, default: "" },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: false }
);

const galleryPhotoSchema = new Schema<IGalleryPhotoItem>(
  {
    id: { type: String, required: true },
    url: { type: String, required: true },
    publicId: { type: String },
    alt: { type: String, default: "" },
    showOnHome: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: false }
);

const siteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, required: true, unique: true, default: "primary" },
    hotelName: { type: String, required: true },
    locality: { type: String, default: "Ram Path, Ayodhya" },
    shortAddress: { type: String, required: true },
    address: { type: String, required: true },
    phonePrimary: { type: String, required: true },
    phoneSecondary: { type: String, default: "" },
    email: { type: String, required: true },
    whatsappUrl: { type: String, default: "" },
    directionsUrl: { type: String, default: "" },
    mapsEmbedUrl: { type: String, default: "" },
    priceRange: { type: String, default: "2000 Rs.-2500 Rs." },
    footerAbout: { type: String, default: "" },
    checkInTime: { type: String, required: true },
    checkOutTime: { type: String, required: true },
    earlyCheckInPolicy: { type: String, default: "" },
    cancellationPolicy: { type: String, default: "" },
    heroSlides: { type: [heroSlideSchema], default: [] },
    gallery: { type: [galleryPhotoSchema], default: [] },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model<ISiteSettings>(
  "SiteSettings",
  siteSettingsSchema
);
