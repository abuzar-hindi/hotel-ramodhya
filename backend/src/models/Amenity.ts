import mongoose, { Schema, type Document, type Types } from "mongoose";
import type { IMediaRef } from "./RoomType.js";

export interface IAmenity extends Document {
  name: string;
  description: string;
  categoryId: Types.ObjectId;
  icon: IMediaRef;
  showOnHome: boolean;
  isVisible: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const amenityIconSchema = new Schema<IMediaRef>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true },
    alt: { type: String, default: "", trim: true },
    width: { type: Number },
    height: { type: Number },
  },
  { _id: false }
);

const amenitySchema = new Schema<IAmenity>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "AmenityCategory",
      required: true,
      index: true,
    },
    icon: { type: amenityIconSchema, required: true },
    showOnHome: { type: Boolean, default: false, index: true },
    isVisible: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

amenitySchema.index({ isVisible: 1, sortOrder: 1, createdAt: 1 });
amenitySchema.index({ categoryId: 1, sortOrder: 1 });

export const Amenity = mongoose.model<IAmenity>("Amenity", amenitySchema);
