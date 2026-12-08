import mongoose, { Schema, type Document, type Types } from "mongoose";

export type EnquiryStatus = "new" | "contacted" | "confirmed" | "closed";

export interface ITariffSnapshot {
  tariffId?: Types.ObjectId;
  mealPlanCode: string;
  mealPlanLabel: string;
  inclusions: string[];
  nightlyRate: number;
  nights: number;
  estimatedTotal: number;
  pricingBasis: "per_room_per_night";
}

export const tariffSnapshotSchema = new Schema<ITariffSnapshot>(
  {
    tariffId: {
      type: Schema.Types.ObjectId,
      ref: "RoomTariff",
      default: undefined,
    },
    mealPlanCode: { type: String, required: true, trim: true, uppercase: true },
    mealPlanLabel: { type: String, required: true, trim: true },
    inclusions: { type: [String], default: [] },
    nightlyRate: { type: Number, required: true, min: 0 },
    nights: { type: Number, required: true, min: 1 },
    estimatedTotal: { type: Number, required: true, min: 0 },
    pricingBasis: {
      type: String,
      enum: ["per_room_per_night"],
      default: "per_room_per_night",
    },
  },
  { _id: false }
);

export interface IEnquiry extends Document {
  reference: string;
  idempotencyKey?: string;
  guestName: string;
  phone: string;
  email: string;
  roomTypeId?: Types.ObjectId;
  roomSlug: string;
  preferredRoomName: string;
  tariffSnapshot?: ITariffSnapshot;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  specialRequests: string;
  internalNotes: string;
  status: EnquiryStatus;
  linkedBookingId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const enquirySchema = new Schema<IEnquiry>(
  {
    reference: { type: String, required: true, unique: true, trim: true },
    idempotencyKey: { type: String, trim: true, default: undefined },
    guestName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true },
    roomTypeId: {
      type: Schema.Types.ObjectId,
      ref: "RoomType",
      default: undefined,
    },
    roomSlug: { type: String, default: "", trim: true },
    preferredRoomName: { type: String, default: "", trim: true },
    tariffSnapshot: { type: tariffSnapshotSchema, default: undefined },
    checkIn: { type: String, required: true },
    checkOut: { type: String, required: true },
    adults: { type: Number, required: true, min: 1, default: 2 },
    children: { type: Number, required: true, min: 0, default: 0 },
    specialRequests: { type: String, default: "", trim: true },
    internalNotes: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["new", "contacted", "confirmed", "closed"],
      default: "new",
      index: true,
    },
    linkedBookingId: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
      default: undefined,
    },
  },
  { timestamps: true }
);

// Idempotency key deduplicates double-clicks / retries on public enquiry submission
enquirySchema.index(
  { idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: {
      idempotencyKey: { $exists: true, $type: "string" },
    },
  }
);

enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ status: 1, createdAt: -1 });

export const Enquiry = mongoose.model<IEnquiry>("Enquiry", enquirySchema);
