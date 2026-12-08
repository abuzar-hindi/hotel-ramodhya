import type { ClientSession, Types } from "mongoose";
import type { ITariffSnapshot } from "../models/Enquiry.js";
import { RoomTariff, type IRoomTariff } from "../models/RoomTariff.js";
import { RoomType } from "../models/RoomType.js";
import { addDays } from "../utils/dates.js";

export type TariffLike = Pick<
  IRoomTariff,
  | "_id"
  | "roomTypeId"
  | "mealPlanCode"
  | "label"
  | "inclusions"
  | "nightlyRate"
  | "validFrom"
  | "validTo"
  | "isActive"
  | "isDefault"
  | "sortOrder"
>;

export function isTariffApplicableForDates(
  tariff: Pick<IRoomTariff, "isActive" | "validFrom" | "validTo">,
  checkIn?: string,
  checkOut?: string
): boolean {
  if (!tariff.isActive) return false;
  if (!checkIn || !checkOut) return true;

  const validFrom = tariff.validFrom?.trim() || null;
  const validTo = tariff.validTo?.trim() || null;

  if (validFrom && checkIn < validFrom) {
    return false;
  }
  if (validTo) {
    const lastNight = addDays(checkOut, -1);
    if (lastNight > validTo) {
      return false;
    }
  }
  return true;
}

export async function getTariffsForRoomsMap(
  roomTypeIds: Array<string | Types.ObjectId>,
  options?: {
    activeOnly?: boolean;
    checkIn?: string;
    checkOut?: string;
    session?: ClientSession;
  }
): Promise<Map<string, TariffLike[]>> {
  const map = new Map<string, TariffLike[]>();
  if (roomTypeIds.length === 0) return map;

  const query: Record<string, unknown> = {
    roomTypeId: { $in: roomTypeIds },
  };
  if (options?.activeOnly) {
    query.isActive = true;
  }

  const docs = await RoomTariff.find(query)
    .sort({ sortOrder: 1, createdAt: 1 })
    .session(options?.session ?? null)
    .lean<TariffLike[]>();

  for (const doc of docs) {
    if (
      options?.activeOnly &&
      options.checkIn &&
      options.checkOut &&
      !isTariffApplicableForDates(doc, options.checkIn, options.checkOut)
    ) {
      continue;
    }
    const key = doc.roomTypeId.toString();
    const list = map.get(key) || [];
    list.push(doc);
    map.set(key, list);
  }

  return map;
}

export async function getActiveTariffsForRoom(
  roomTypeId: string | Types.ObjectId,
  checkIn?: string,
  checkOut?: string
): Promise<TariffLike[]> {
  const map = await getTariffsForRoomsMap([roomTypeId], {
    activeOnly: true,
    checkIn,
    checkOut,
  });
  return map.get(roomTypeId.toString()) || [];
}

export function buildTariffSnapshot(
  tariff: Pick<
    IRoomTariff,
    "_id" | "mealPlanCode" | "label" | "inclusions" | "nightlyRate"
  >,
  nights: number,
  quantity = 1
): ITariffSnapshot {
  const safeNights = Math.max(1, nights);
  const safeQty = Math.max(1, quantity);
  return {
    tariffId: tariff._id as Types.ObjectId,
    mealPlanCode: tariff.mealPlanCode,
    mealPlanLabel: tariff.label,
    inclusions: [...(tariff.inclusions || [])],
    nightlyRate: tariff.nightlyRate,
    nights: safeNights,
    estimatedTotal: tariff.nightlyRate * safeNights * safeQty,
    pricingBasis: "per_room_per_night",
  };
}

export async function syncRoomDisplayedRateFromTariffs(
  roomTypeId: string | Types.ObjectId,
  session?: ClientSession
): Promise<void> {
  const activeTariffs = await RoomTariff.find({
    roomTypeId,
    isActive: true,
  })
    .sort({ isDefault: -1, nightlyRate: 1, sortOrder: 1 })
    .session(session ?? null);

  if (activeTariffs.length === 0) return;

  const preferred =
    activeTariffs.find((t) => t.isDefault) ||
    activeTariffs.find((t) => t.mealPlanCode === "EP") ||
    activeTariffs[0];

  await RoomType.updateOne(
    { _id: roomTypeId },
    { $set: { displayedRate: Math.round(preferred.nightlyRate) } },
    { session }
  );
}
