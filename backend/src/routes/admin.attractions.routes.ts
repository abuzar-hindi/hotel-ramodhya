import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import {
  requireAdminAuth,
  requireCsrfProtection,
} from "../middleware/auth.js";
import { Attraction } from "../models/Attraction.js";
import {
  markMediaAttached,
  safelyDeleteUnreferencedAssets,
} from "../services/media.service.js";
import {
  asyncHandler,
  BadRequestError,
  NotFoundError,
} from "../utils/errors.js";
import { serializeAttraction } from "../utils/serializers.js";

const router = Router();

router.use(requireAdminAuth, requireCsrfProtection);

const imageRefSchema = z
  .object({
    url: z.string().trim().min(1, "Image URL is required.").max(1000),
    publicId: z.string().trim().max(300).optional(),
    alt: z.string().trim().max(300).optional().default(""),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
  })
  .nullish()
  .transform((val) => val ?? undefined);

const attractionInputSchema = z.object({
  title: z.string().trim().min(1, "Attraction name is required.").max(140),
  placeName: z.string().trim().max(240).optional().default(""),
  mapDestination: z.string().trim().max(300).optional().default(""),
  mapUrl: z
    .string()
    .trim()
    .max(600)
    .optional()
    .default("")
    .refine(
      (val) => !val || /^https?:\/\/.+/i.test(val),
      "Please enter a valid http(s) Google Maps link."
    ),
  roadDistanceKm: z
    .preprocess(
      (val) =>
        val === "" || val === null || val === undefined ? null : Number(val),
      z.number().min(0).max(1000).nullable().optional()
    )
    .transform((val) => (val === undefined ? null : val)),
  subtitle: z
    .string()
    .trim()
    .max(160)
    .optional()
    .default("Ram Path, Ayodhya"),
  image: imageRefSchema,
  isPublished: z.boolean().default(true),
  showOnHome: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(1000).optional(),
});

const reorderSchema = z.object({
  orderedIds: z.array(z.string().trim().min(1)).min(1),
});

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.setHeader("Cache-Control", "no-store, private");
    const items = await Attraction.find({}).sort({ sortOrder: 1, createdAt: 1 });
    res.json({ items: items.map(serializeAttraction) });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const parsed = attractionInputSchema.parse(req.body);
    if (!parsed.mapDestination && !parsed.placeName && !parsed.mapUrl) {
      throw new BadRequestError(
        "Please provide a map destination name or Google Maps link."
      );
    }

    const count = await Attraction.countDocuments();
    const created = await Attraction.create({
      title: parsed.title,
      placeName: parsed.placeName || parsed.mapDestination || parsed.title,
      mapDestination: parsed.mapDestination || parsed.placeName || parsed.title,
      mapUrl: parsed.mapUrl,
      roadDistanceKm: parsed.roadDistanceKm,
      subtitle: parsed.subtitle || "Ram Path, Ayodhya",
      image: parsed.image
        ? { ...parsed.image, alt: parsed.image.alt || parsed.title }
        : undefined,
      isPublished: parsed.isPublished,
      showOnHome: parsed.showOnHome,
      sortOrder: parsed.sortOrder ?? count + 1,
    });

    await markMediaAttached([parsed.image?.publicId]);
    res.status(201).json({ attraction: serializeAttraction(created) });
  })
);

router.post(
  "/reorder",
  asyncHandler(async (req, res) => {
    const { orderedIds } = reorderSchema.parse(req.body);
    for (const id of orderedIds) {
      if (!mongoose.isValidObjectId(id)) {
        throw new BadRequestError("Invalid attraction ID in reorder list.");
      }
    }

    await Promise.all(
      orderedIds.map((id, index) =>
        Attraction.updateOne({ _id: id }, { $set: { sortOrder: index + 1 } })
      )
    );

    const items = await Attraction.find({}).sort({ sortOrder: 1, createdAt: 1 });
    res.json({ items: items.map(serializeAttraction) });
  })
);

router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id || "");
    if (!mongoose.isValidObjectId(id)) {
      throw new NotFoundError("Attraction not found.");
    }

    const parsed = attractionInputSchema.parse(req.body);
    if (!parsed.mapDestination && !parsed.placeName && !parsed.mapUrl) {
      throw new BadRequestError(
        "Please provide a map destination name or Google Maps link."
      );
    }

    const existing = await Attraction.findById(id);
    if (!existing) {
      throw new NotFoundError("Attraction not found.");
    }

    const previousPublicId = existing.image?.publicId;
    existing.title = parsed.title;
    existing.placeName = parsed.placeName || parsed.mapDestination || parsed.title;
    existing.mapDestination =
      parsed.mapDestination || parsed.placeName || parsed.title;
    existing.mapUrl = parsed.mapUrl;
    existing.roadDistanceKm = parsed.roadDistanceKm;
    existing.subtitle = parsed.subtitle || "Ram Path, Ayodhya";
    existing.image = parsed.image
      ? { ...parsed.image, alt: parsed.image.alt || parsed.title }
      : undefined;
    existing.isPublished = parsed.isPublished;
    existing.showOnHome = parsed.showOnHome;
    if (parsed.sortOrder !== undefined) {
      existing.sortOrder = parsed.sortOrder;
    }

    await existing.save();
    await markMediaAttached([parsed.image?.publicId]);

    if (previousPublicId && previousPublicId !== parsed.image?.publicId) {
      await safelyDeleteUnreferencedAssets([previousPublicId]);
    }

    res.json({ attraction: serializeAttraction(existing) });
  })
);

router.post(
  "/:id/toggle-visibility",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id || "");
    if (!mongoose.isValidObjectId(id)) {
      throw new NotFoundError("Attraction not found.");
    }

    const attraction = await Attraction.findById(id);
    if (!attraction) {
      throw new NotFoundError("Attraction not found.");
    }

    attraction.isPublished = !attraction.isPublished;
    await attraction.save();

    res.json({ attraction: serializeAttraction(attraction) });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id || "");
    if (!mongoose.isValidObjectId(id)) {
      throw new NotFoundError("Attraction not found.");
    }

    const deleted = await Attraction.findByIdAndDelete(id);
    if (!deleted) {
      throw new NotFoundError("Attraction not found.");
    }

    if (deleted.image?.publicId) {
      await safelyDeleteUnreferencedAssets([deleted.image.publicId]);
    }

    res.json({ ok: true });
  })
);

export default router;
