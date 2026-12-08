import mongoose, { Schema, type Document } from "mongoose";

export interface IAmenityCategory extends Document {
  name: string;
  normalizedName: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const amenityCategorySchema = new Schema<IAmenityCategory>(
  {
    name: { type: String, required: true, trim: true },
    normalizedName: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    sortOrder: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

amenityCategorySchema.index({ sortOrder: 1, createdAt: 1 });

export const AmenityCategory = mongoose.model<IAmenityCategory>(
  "AmenityCategory",
  amenityCategorySchema
);
