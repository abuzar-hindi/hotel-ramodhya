import mongoose, { Schema, type Document } from "mongoose";
import type { IMediaRef } from "./RoomType.js";

export interface IAttraction extends Document {
  title: string;
  placeName: string;
  mapDestination: string;
  mapUrl: string;
  roadDistanceKm?: number | null;
  subtitle: string;
  image?: IMediaRef;
  isPublished: boolean;
  showOnHome: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const attractionImageSchema = new Schema<IMediaRef>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true },
    alt: { type: String, default: "", trim: true },
    width: { type: Number },
    height: { type: Number },
  },
  { _id: false }
);

const attractionSchema = new Schema<IAttraction>(
  {
    title: { type: String, required: true, trim: true },
    placeName: { type: String, default: "", trim: true },
    mapDestination: { type: String, default: "", trim: true },
    mapUrl: { type: String, default: "", trim: true },
    roadDistanceKm: { type: Number, default: null, min: 0 },
    subtitle: { type: String, default: "Ram Path, Ayodhya", trim: true },
    image: { type: attractionImageSchema, default: undefined },
    isPublished: { type: Boolean, default: true, index: true },
    showOnHome: { type: Boolean, default: false, index: true },
    sortOrder: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

attractionSchema.index({ isPublished: 1, sortOrder: 1 });
attractionSchema.index({ isPublished: 1, showOnHome: 1, sortOrder: 1 });

export const Attraction = mongoose.model<IAttraction>(
  "Attraction",
  attractionSchema
);
