import mongoose, { Schema, type Document } from "mongoose";

export interface IAdminUser extends Document {
  email: string;
  name: string;
  role: "Manager" | "Front Desk";
  passwordHash: string;
  passwordChangedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const adminUserSchema = new Schema<IAdminUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ["Manager", "Front Desk"],
      default: "Manager",
    },
    passwordHash: {
      type: String,
      required: true,
    },
    passwordChangedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  { timestamps: true }
);

export const AdminUser = mongoose.model<IAdminUser>(
  "AdminUser",
  adminUserSchema
);
