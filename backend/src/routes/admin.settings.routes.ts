import { Router } from "express";
import { z } from "zod";
import {
  requireAdminAuth,
  requireCsrfProtection,
} from "../middleware/auth.js";
import { SiteSettings } from "../models/SiteSettings.js";
import {
  markMediaAttached,
  safelyDeleteUnreferencedAssets,
} from "../services/media.service.js";
import { seedDefaultHotelData } from "../services/seed.service.js";
import { asyncHandler } from "../utils/errors.js";
import { serializeAdminSettings } from "../utils/serializers.js";

const router = Router();

router.use(requireAdminAuth, requireCsrfProtection);

const galleryItemSchema = z.object({
  id: z.string().trim().min(1).max(120),
  url: z.string().trim().min(1).max(1000),
  publicId: z.string().trim().max(300).optional(),
  alt: z.string().trim().max(300).default(""),
  showOnHome: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

const heroSlideSchema = z.object({
  id: z.string().trim().min(1).max(120),
  url: z.string().trim().min(1).max(1000),
  publicId: z.string().trim().max(300).optional(),
  alt: z.string().trim().max(300).default(""),
  title: z.string().trim().max(200).default(""),
  subtitle: z.string().trim().max(500).default(""),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

const updateSettingsSchema = z.object({
  hotelName: z.string().trim().min(1, "Hotel name is required.").max(140),
  locality: z.string().trim().max(140).optional().default("Ram Path, Ayodhya"),
  shortAddress: z.string().trim().min(1).max(300),
  address: z.string().trim().min(1).max(400),
  phonePrimary: z.string().trim().min(5, "Primary phone is required.").max(40),
  phoneSecondary: z.string().trim().max(40).optional().default(""),
  email: z.string().trim().email("Please enter a valid contact email."),
  whatsappUrl: z.string().trim().max(300).optional().default(""),
  directionsUrl: z.string().trim().max(400).optional().default(""),
  mapsEmbedUrl: z.string().trim().max(800).optional().default(""),
  priceRange: z.string().trim().max(100).optional().default("2000 Rs.-2500 Rs."),
  footerAbout: z.string().trim().max(1000).optional().default(""),
  checkInTime: z.string().trim().min(1, "Check-in time is required.").max(60),
  checkOutTime: z.string().trim().min(1, "Check-out time is required.").max(60),
  earlyCheckInPolicy: z.string().trim().max(2000).optional().default(""),
  cancellationPolicy: z.string().trim().max(2000).optional().default(""),
  heroSlides: z.array(heroSlideSchema).max(10).optional(),
  gallery: z.array(galleryItemSchema).max(40).default([]),
});

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.setHeader("Cache-Control", "no-store, private");
    let settings = await SiteSettings.findOne({ key: "primary" });
    if (!settings) {
      await seedDefaultHotelData();
      settings = await SiteSettings.findOne({ key: "primary" });
    }
    res.json({ settings: settings ? serializeAdminSettings(settings) : null });
  })
);

router.put(
  "/",
  asyncHandler(async (req, res) => {
    const parsed = updateSettingsSchema.parse(req.body);
    let existing = await SiteSettings.findOne({ key: "primary" });
    if (!existing) {
      await seedDefaultHotelData();
      existing = await SiteSettings.findOne({ key: "primary" });
    }

    const oldPublicIds = new Set<string>();
    if (existing) {
      for (const item of existing.gallery || []) {
        if (item.publicId) oldPublicIds.add(item.publicId);
      }
      for (const slide of existing.heroSlides || []) {
        if (slide.publicId) oldPublicIds.add(slide.publicId);
      }
    }

    const normalizedGallery = parsed.gallery.map((g, idx) => ({
      ...g,
      sortOrder: idx + 1,
    }));
    const normalizedSlides = parsed.heroSlides
      ? parsed.heroSlides.map((s, idx) => ({ ...s, sortOrder: idx + 1 }))
      : existing?.heroSlides || [];

    const nextPublicIds = new Set<string>();
    for (const item of normalizedGallery) {
      if (item.publicId) nextPublicIds.add(item.publicId);
    }
    for (const slide of normalizedSlides) {
      if (slide.publicId) nextPublicIds.add(slide.publicId);
    }

    const updated = await SiteSettings.findOneAndUpdate(
      { key: "primary" },
      {
        $set: {
          hotelName: parsed.hotelName,
          locality: parsed.locality,
          shortAddress: parsed.shortAddress,
          address: parsed.address,
          phonePrimary: parsed.phonePrimary,
          phoneSecondary: parsed.phoneSecondary,
          email: parsed.email,
          whatsappUrl: parsed.whatsappUrl,
          directionsUrl: parsed.directionsUrl,
          ...(parsed.mapsEmbedUrl ? { mapsEmbedUrl: parsed.mapsEmbedUrl } : {}),
          priceRange: parsed.priceRange,
          footerAbout: parsed.footerAbout,
          checkInTime: parsed.checkInTime,
          checkOutTime: parsed.checkOutTime,
          earlyCheckInPolicy: parsed.earlyCheckInPolicy,
          cancellationPolicy: parsed.cancellationPolicy,
          heroSlides: normalizedSlides,
          gallery: normalizedGallery,
        },
      },
      { new: true, upsert: true }
    );

    await markMediaAttached(Array.from(nextPublicIds));

    const removedPublicIds = Array.from(oldPublicIds).filter(
      (pid) => !nextPublicIds.has(pid)
    );
    await safelyDeleteUnreferencedAssets(removedPublicIds);

    res.json({ settings: serializeAdminSettings(updated) });
  })
);

export default router;
