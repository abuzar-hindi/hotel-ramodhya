import mongoose, { Schema, type ClientSession, type Document } from "mongoose";

export interface ICounter extends Document<string> {
  _id: string;
  seq: number;
}

const counterSchema = new Schema<ICounter>({
  _id: { type: String, required: true },
  seq: { type: Number, required: true, default: 1000 },
});

export const Counter = mongoose.model<ICounter>("Counter", counterSchema);

export async function nextReferenceNumber(
  key: "booking" | "enquiry",
  prefix: "HR" | "ENQ",
  startAt: number,
  session?: ClientSession
): Promise<string> {
  const existing = await Counter.findById(key).session(session ?? null);
  if (!existing) {
    await Counter.updateOne(
      { _id: key },
      { $setOnInsert: { seq: startAt } },
      { upsert: true, session }
    );
  }
  const updated = await Counter.findOneAndUpdate(
    { _id: key },
    { $inc: { seq: 1 } },
    { new: true, session }
  );
  const seq = updated?.seq ?? startAt + 1;
  return `${prefix}-${seq}`;
}
