import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IMediaUpload extends Document {
  publicId: string;
  secureUrl: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
  uploadedByAdminId: Types.ObjectId;
  attached: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const mediaUploadSchema = new Schema<IMediaUpload>(
  {
    publicId: { type: String, required: true, unique: true, trim: true },
    secureUrl: { type: String, required: true, trim: true },
    width: { type: Number },
    height: { type: Number },
    format: { type: String },
    bytes: { type: Number },
    uploadedByAdminId: {
      type: Schema.Types.ObjectId,
      ref: "AdminUser",
      required: true,
      index: true,
    },
    attached: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const MediaUpload = mongoose.model<IMediaUpload>(
  "MediaUpload",
  mediaUploadSchema
);
