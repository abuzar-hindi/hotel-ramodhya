import { Router } from "express";
import { requireAdminAuth } from "../middleware/auth.js";
import { Booking } from "../models/Booking.js";
import { Enquiry } from "../models/Enquiry.js";
import { RoomType } from "../models/RoomType.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { calculateAvailabilityForRooms } from "../services/availability.service.js";
import { addDays, getHotelTodayIso } from "../utils/dates.js";
import { asyncHandler } from "../utils/errors.js";
import { serializeBooking, serializeEnquiry } from "../utils/serializers.js";

const router = Router();

router.use(requireAdminAuth);

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.setHeader("Cache-Control", "no-store, private");
    const now = new Date();
    const today = getHotelTodayIso(now);
    const tomorrow = addDays(today, 1);

    const [
      rooms,
      arrivalsToday,
      departuresToday,
      upcomingConfirmed,
      newEnquiriesCount,
      recentEnquiries,
      settingsDoc,
    ] = await Promise.all([
      RoomType.find({}).sort({ sortOrder: 1, createdAt: 1 }),
      Booking.find({ status: "confirmed", checkIn: today }).sort({
        createdAt: -1,
      }),
      Booking.find({ status: "confirmed", checkOut: today }).sort({
        createdAt: -1,
      }),
      Booking.find({ status: "confirmed", checkOut: { $gt: today } })
        .sort({ checkIn: 1, createdAt: -1 })
        .limit(50),
      Enquiry.countDocuments({ status: "new" }),
      Enquiry.find({}).sort({ createdAt: -1 }).limit(6),
      SiteSettings.findOne({ key: "primary" }).select("checkOutTime").lean(),
    ]);

    const checkOutTime = settingsDoc?.checkOutTime || "10:00 AM";

    const tonightAvailability = await calculateAvailabilityForRooms(
      rooms,
      today,
      tomorrow
    );

    res.json({
      today,
      counts: {
        arrivalsToday: arrivalsToday.length,
        departuresToday: departuresToday.length,
        upcomingConfirmed: upcomingConfirmed.length,
        newEnquiries: newEnquiriesCount,
      },
      arrivalsToday: arrivalsToday.map((b) =>
        serializeBooking(b, checkOutTime, now)
      ),
      departuresToday: departuresToday.map((b) =>
        serializeBooking(b, checkOutTime, now)
      ),
      upcomingConfirmed: upcomingConfirmed
        .slice(0, 6)
        .map((b) => serializeBooking(b, checkOutTime, now)),
      recentEnquiries: recentEnquiries.map(serializeEnquiry),
      tonightAvailability: tonightAvailability.map((item) => ({
        roomTypeId: item.roomType._id.toString(),
        name: item.roomType.name,
        isPublished: item.roomType.isPublished,
        totalRooms: item.totalRooms,
        maxBooked: item.maxBooked,
        available: item.available,
        status: item.status,
      })),
    });
  })
);

export default router;
