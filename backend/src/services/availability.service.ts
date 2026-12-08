import type { ClientSession, Types } from "mongoose";
import { Booking, type IBooking } from "../models/Booking.js";
import { RoomType, type IRoomType } from "../models/RoomType.js";
import {
  addDays,
  enumerateStayNights,
  formatReadableDate,
  getHotelTodayIso,
} from "../utils/dates.js";
import { ConflictError, NotFoundError } from "../utils/errors.js";

export type AvailabilityStatus = "available" | "limited" | "sold_out";

export interface NightAvailability {
  date: string;
  booked: number;
  available: number;
}

export interface RoomAvailabilitySource {
  _id: Types.ObjectId;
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
  photos: IRoomType["photos"];
  breadcrumbImage?: IRoomType["breadcrumbImage"];
  bookingUrl?: string;
  seo: IRoomType["seo"];
  sortOrder: number;
}

export interface RoomAvailabilityResult {
  roomType: RoomAvailabilitySource;
  totalRooms: number;
  maxBooked: number;
  available: number;
  status: AvailabilityStatus;
  limitingNight: string | null;
  nightBreakdown: NightAvailability[];
}

/**
 * Acquires transactional write locks on RoomType documents in deterministic ID order.
 * Prevents concurrent bookings or inventory changes from overbooking or deadlocking.
 */
export async function lockRoomTypesInOrder(
  roomTypeIds: Array<string | Types.ObjectId>,
  session: ClientSession
): Promise<Map<string, IRoomType>> {
  const uniqueSortedIds = Array.from(
    new Set(roomTypeIds.map((id) => id.toString()))
  ).sort();

  const locked = new Map<string, IRoomType>();
  for (const id of uniqueSortedIds) {
    const doc = await RoomType.findOneAndUpdate(
      { _id: id },
      { $inc: { bookingLockSeq: 1 } },
      { session, new: true }
    );
    if (!doc) {
      throw new NotFoundError("Selected room type was not found.");
    }
    locked.set(id, doc);
  }
  return locked;
}

export function computeStayAvailability(
  roomType: RoomAvailabilitySource,
  checkIn: string,
  checkOut: string,
  confirmedBookings: Pick<
    IBooking,
    "_id" | "roomTypeId" | "checkIn" | "checkOut" | "quantity" | "status"
  >[],
  excludeBookingId?: string
): RoomAvailabilityResult {
  const nights = enumerateStayNights(checkIn, checkOut);
  const totalRooms = Math.max(0, roomType.inventoryCount);
  const roomId = roomType._id.toString();

  if (nights.length === 0) {
    return {
      roomType,
      totalRooms,
      maxBooked: 0,
      available: totalRooms,
      status: totalRooms > 0 ? "available" : "sold_out",
      limitingNight: null,
      nightBreakdown: [],
    };
  }

  let maxBooked = 0;
  let limitingNight: string | null = null;
  const nightBreakdown: NightAvailability[] = [];

  for (const night of nights) {
    let booked = 0;
    for (const booking of confirmedBookings) {
      if (booking.status !== "confirmed") continue;
      if (booking.roomTypeId.toString() !== roomId) continue;
      if (excludeBookingId && booking._id.toString() === excludeBookingId) {
        continue;
      }
      if (booking.checkIn <= night && night < booking.checkOut) {
        booked += booking.quantity;
      }
    }

    const available = Math.max(0, totalRooms - booked);
    nightBreakdown.push({ date: night, booked, available });

    if (booked > maxBooked || limitingNight === null) {
      maxBooked = booked;
      limitingNight = night;
    }
  }

  const available = Math.max(0, totalRooms - maxBooked);
  const status: AvailabilityStatus =
    available === 0 ? "sold_out" : available === 1 ? "limited" : "available";

  return {
    roomType,
    totalRooms,
    maxBooked,
    available,
    status,
    limitingNight,
    nightBreakdown,
  };
}

export async function assertRoomCapacityAvailable(
  roomType: IRoomType,
  checkIn: string,
  checkOut: string,
  requestedQuantity: number,
  session: ClientSession,
  excludeBookingId?: string
): Promise<RoomAvailabilityResult> {
  const overlapping = await Booking.find({
    roomTypeId: roomType._id,
    status: "confirmed",
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
    ...(excludeBookingId ? { _id: { $ne: excludeBookingId } } : {}),
  })
    .select("_id roomTypeId checkIn checkOut quantity status")
    .session(session);

  const summary = computeStayAvailability(
    roomType,
    checkIn,
    checkOut,
    overlapping,
    excludeBookingId
  );

  if (summary.available < requestedQuantity) {
    const worstNight = summary.nightBreakdown.reduce((prev, curr) =>
      curr.available < prev.available ? curr : prev
    );

    if (summary.available === 0) {
      throw new ConflictError(
        `${roomType.name} is sold out on ${formatReadableDate(
          worstNight.date
        )} (${worstNight.booked} of ${summary.totalRooms} rooms booked).`,
        {
          roomTypeId: roomType._id.toString(),
          available: 0,
          totalRooms: summary.totalRooms,
          night: worstNight.date,
        }
      );
    }

    throw new ConflictError(
      `Only ${summary.available} ${roomType.name} ${
        summary.available === 1 ? "room is" : "rooms are"
      } available for the full stay (tightest night: ${formatReadableDate(
        worstNight.date
      )} with ${worstNight.booked} of ${summary.totalRooms} booked).`,
      {
        roomTypeId: roomType._id.toString(),
        available: summary.available,
        totalRooms: summary.totalRooms,
        night: worstNight.date,
      }
    );
  }

  return summary;
}

export async function calculateAvailabilityForRooms(
  rooms: RoomAvailabilitySource[],
  checkIn: string,
  checkOut: string,
  session?: ClientSession
): Promise<RoomAvailabilityResult[]> {
  if (rooms.length === 0) return [];

  const roomIds = rooms.map((r) => r._id);
  const overlapping = await Booking.find({
    roomTypeId: { $in: roomIds },
    status: "confirmed",
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  })
    .select("_id roomTypeId checkIn checkOut quantity status")
    .session(session ?? null);

  return rooms.map((room) =>
    computeStayAvailability(room, checkIn, checkOut, overlapping)
  );
}

export async function getPeakConfirmedCommitment(
  roomTypeId: string,
  fromDateIso: string = getHotelTodayIso(),
  session?: ClientSession
): Promise<{ peakBooked: number; peakDate: string | null }> {
  const map = await getPeakConfirmedCommitmentsForRooms(
    [roomTypeId],
    fromDateIso,
    session
  );
  return map.get(roomTypeId) || { peakBooked: 0, peakDate: null };
}

export async function getPeakConfirmedCommitmentsForRooms(
  roomTypeIds: string[],
  fromDateIso: string = getHotelTodayIso(),
  session?: ClientSession
): Promise<Map<string, { peakBooked: number; peakDate: string | null }>> {
  const result = new Map<
    string,
    { peakBooked: number; peakDate: string | null }
  >();
  for (const id of roomTypeIds) {
    result.set(id, { peakBooked: 0, peakDate: null });
  }
  if (roomTypeIds.length === 0) return result;

  const activeBookings = await Booking.find({
    roomTypeId: { $in: roomTypeIds },
    status: "confirmed",
    checkOut: { $gt: fromDateIso },
  })
    .select("roomTypeId checkIn checkOut quantity")
    .session(session ?? null)
    .lean();

  const perRoomNights = new Map<string, Map<string, number>>();
  for (const booking of activeBookings) {
    const rid = booking.roomTypeId.toString();
    let nightTotals = perRoomNights.get(rid);
    if (!nightTotals) {
      nightTotals = new Map<string, number>();
      perRoomNights.set(rid, nightTotals);
    }
    let cursor = booking.checkIn < fromDateIso ? fromDateIso : booking.checkIn;
    while (cursor < booking.checkOut) {
      nightTotals.set(cursor, (nightTotals.get(cursor) || 0) + booking.quantity);
      cursor = addDays(cursor, 1);
    }
  }

  for (const [rid, nightTotals] of perRoomNights.entries()) {
    let peakBooked = 0;
    let peakDate: string | null = null;
    for (const [date, count] of nightTotals.entries()) {
      if (count > peakBooked) {
        peakBooked = count;
        peakDate = date;
      }
    }
    result.set(rid, { peakBooked, peakDate });
  }

  return result;
}
