import mongoose, { Schema, type Document } from "mongoose";

export interface IMediaRef {
  url: string;
  publicId?: string;
  alt: string;
  label?: string;
  width?: number;
  height?: number;
}

export interface IRoomType extends Document {
  slug: string;
  name: string;
  hotelName: string;
  isPublished: boolean;
  inventoryCount: number;
  maxAdults: number;
  maxChildren: number;
  bedDetails: string;
  displayedRate: number;
  shortSummary: string;
  description: string;
  highlights: string[];
  features: string[];
  photos: IMediaRef[];
  breadcrumbImage?: IMediaRef;
  bookingUrl?: string;
  seo: {
    title: string;
    description: string;
    keywords: string;
    ogTitle: string;
    ogDescription: string;
    h1: string;
    h2: string;
  };
  sortOrder: number;
  bookingLockSeq: number;
  createdAt: Date;
  updatedAt: Date;
}

const mediaRefSchema = new Schema<IMediaRef>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true },
    alt: { type: String, default: "", trim: true },
    label: { type: String, default: "", trim: true, maxlength: 120 },
    width: { type: Number },
    height: { type: Number },
  },
  { _id: false }
);

const roomTypeSchema = new Schema<IRoomType>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    hotelName: { type: String, default: "Hotel Ramodhya", trim: true },
    isPublished: { type: Boolean, default: true, index: true },
    inventoryCount: { type: Number, required: true, min: 0 },
    maxAdults: { type: Number, required: true, min: 1, default: 2 },
    maxChildren: { type: Number, required: true, min: 0, default: 1 },
    bedDetails: { type: String, default: "Double / King Bed", trim: true },
    displayedRate: { type: Number, required: true, min: 0, default: 2400 },
    shortSummary: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    highlights: { type: [String], default: [] },
    features: { type: [String], default: [] },
    photos: { type: [mediaRefSchema], default: [] },
    breadcrumbImage: { type: mediaRefSchema, default: undefined },
    bookingUrl: { type: String, default: "", trim: true },
    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
      keywords: { type: String, default: "" },
      ogTitle: { type: String, default: "" },
      ogDescription: { type: String, default: "" },
      h1: { type: String, default: "" },
      h2: { type: String, default: "" },
    },
    sortOrder: { type: Number, default: 0 },
    bookingLockSeq: { type: Number, default: 0 },
  },
  { timestamps: true }
);

roomTypeSchema.index({ isPublished: 1, sortOrder: 1, createdAt: 1 });

export const RoomType = mongoose.model<IRoomType>("RoomType", roomTypeSchema);
