import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import {
  requireAdminAuth,
  requireCsrfProtection,
} from "../middleware/auth.js";
import { Amenity } from "../models/Amenity.js";
import { AmenityCategory } from "../models/AmenityCategory.js";
import {
  markMediaAttached,
  safelyDeleteUnreferencedAssets,
} from "../services/media.service.js";
import { ensureAmenityCategoriesAndBackfill } from "../services/seed.service.js";
import {
  asyncHandler,
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../utils/errors.js";
import {
  serializeAmenity,
  serializeAmenityCategory,
} from "../utils/serializers.js";

const router = Router();

router.use(requireAdminAuth, requireCsrfProtection);

const categoryInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Category name is required.")
    .max(80, "Category name cannot exceed 80 characters."),
});

const amenityInputSchema = z.object({
  name: z.string().trim().min(1, "Amenity name is required.").max(140),
  description: z.string().trim().max(400).optional().default(""),
  categoryId: z.string().trim().min(1, "Please select an amenity category."),
  icon: z.object({
    url: z.string().trim().min(1, "Amenity icon image is required.").max(1000),
    publicId: z.string().trim().max(300).optional(),
    alt: z.string().trim().max(200).optional().default(""),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
  }),
  showOnHome: z.boolean().default(false),
  isVisible: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(1000).optional(),
});

const reorderSchema = z.object({
  orderedIds: z.array(z.string().trim().min(1)).min(1),
});

async function loadCategoriesWithCounts() {
  await ensureAmenityCategoriesAndBackfill();
  const [categories, countRows] = await Promise.all([
    AmenityCategory.find({}).sort({ sortOrder: 1, createdAt: 1 }).lean(),
    Amenity.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      { $group: { _id: "$categoryId", count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map<string, number>();
  for (const row of countRows) {
    if (row._id) {
      countMap.set(row._id.toString(), row.count);
    }
  }

  return categories.map((cat) =>
    serializeAmenityCategory(cat, countMap.get(cat._id.toString()) ?? 0)
  );
}

router.get(
  "/categories",
  asyncHandler(async (_req, res) => {
    res.setHeader("Cache-Control", "no-store, private");
    const categories = await loadCategoriesWithCounts();
    res.json({ categories });
  })
);

router.post(
  "/categories",
  asyncHandler(async (req, res) => {
    const parsed = categoryInputSchema.parse(req.body);
    const normalizedName = parsed.name.toLowerCase();

    const duplicate = await AmenityCategory.findOne({ normalizedName }).lean();
    if (duplicate) {
      throw new ConflictError("A category with this name already exists.");
    }

    const count = await AmenityCategory.countDocuments();
    const created = await AmenityCategory.create({
      name: parsed.name,
      normalizedName,
      sortOrder: count + 1,
    });

    res.status(201).json({ category: serializeAmenityCategory(created, 0) });
  })
);

router.post(
  "/categories/reorder",
  asyncHandler(async (req, res) => {
    const { orderedIds } = reorderSchema.parse(req.body);
    for (const id of orderedIds) {
      if (!mongoose.isValidObjectId(id)) {
        throw new BadRequestError("Invalid category ID in reorder list.");
      }
    }

    await Promise.all(
      orderedIds.map((id, index) =>
        AmenityCategory.updateOne(
          { _id: id },
          { $set: { sortOrder: index + 1 } }
        )
      )
    );

    const categories = await loadCategoriesWithCounts();
    res.json({ categories });
  })
);

router.patch(
  "/categories/:id",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id || "");
    if (!mongoose.isValidObjectId(id)) {
      throw new NotFoundError("Amenity category not found.");
    }

    const parsed = categoryInputSchema.parse(req.body);
    const normalizedName = parsed.name.toLowerCase();

    const existing = await AmenityCategory.findById(id);
    if (!existing) {
      throw new NotFoundError("Amenity category not found.");
    }

    const duplicate = await AmenityCategory.findOne({
      normalizedName,
      _id: { $ne: existing._id },
    }).lean();
    if (duplicate) {
      throw new ConflictError("A category with this name already exists.");
    }

    existing.name = parsed.name;
    existing.normalizedName = normalizedName;
    await existing.save();

    const amenityCount = await Amenity.countDocuments({
      categoryId: existing._id,
    });
    res.json({ category: serializeAmenityCategory(existing, amenityCount) });
  })
);

router.delete(
  "/categories/:id",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id || "");
    if (!mongoose.isValidObjectId(id)) {
      throw new NotFoundError("Amenity category not found.");
    }

    const existing = await AmenityCategory.findById(id);
    if (!existing) {
      throw new NotFoundError("Amenity category not found.");
    }

    const assignedCount = await Amenity.countDocuments({
      categoryId: existing._id,
    });
    if (assignedCount > 0) {
      throw new ConflictError(
        `Cannot remove "${existing.name}" because ${assignedCount} ${
          assignedCount === 1 ? "amenity is" : "amenities are"
        } still assigned to it. Move them to another category first.`
      );
    }

    await AmenityCategory.deleteOne({ _id: existing._id });
    res.json({ ok: true });
  })
);

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.setHeader("Cache-Control", "no-store, private");
    const [categories, items] = await Promise.all([
      loadCategoriesWithCounts(),
      Amenity.find({}).sort({ sortOrder: 1, createdAt: 1 }),
    ]);

    const categoryNameMap = new Map(categories.map((c) => [c.id, c.name]));

    res.json({
      categories,
      items: items.map((item) =>
        serializeAmenity(item, categoryNameMap.get(item.categoryId?.toString() || ""))
      ),
    });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const parsed = amenityInputSchema.parse(req.body);
    if (!mongoose.isValidObjectId(parsed.categoryId)) {
      throw new BadRequestError("Please select a valid amenity category.");
    }

    const category = await AmenityCategory.findById(parsed.categoryId).lean();
    if (!category) {
      throw new BadRequestError("Selected amenity category does not exist.");
    }

    const count = await Amenity.countDocuments();
    const created = await Amenity.create({
      name: parsed.name,
      description: parsed.description,
      categoryId: category._id,
      icon: {
        ...parsed.icon,
        alt: parsed.icon.alt || parsed.name,
      },
      showOnHome: parsed.showOnHome,
      isVisible: parsed.isVisible,
      sortOrder: parsed.sortOrder ?? count + 1,
    });

    await markMediaAttached([parsed.icon.publicId]);
    res
      .status(201)
      .json({ amenity: serializeAmenity(created, category.name) });
  })
);

router.post(
  "/reorder",
  asyncHandler(async (req, res) => {
    const { orderedIds } = reorderSchema.parse(req.body);
    for (const id of orderedIds) {
      if (!mongoose.isValidObjectId(id)) {
        throw new BadRequestError("Invalid amenity ID in reorder list.");
      }
    }

    await Promise.all(
      orderedIds.map((id, index) =>
        Amenity.updateOne({ _id: id }, { $set: { sortOrder: index + 1 } })
      )
    );

    const [categories, items] = await Promise.all([
      loadCategoriesWithCounts(),
      Amenity.find({}).sort({ sortOrder: 1, createdAt: 1 }),
    ]);
    const categoryNameMap = new Map(categories.map((c) => [c.id, c.name]));

    res.json({
      categories,
      items: items.map((item) =>
        serializeAmenity(item, categoryNameMap.get(item.categoryId?.toString() || ""))
      ),
    });
  })
);

router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id || "");
    if (!mongoose.isValidObjectId(id)) {
      throw new NotFoundError("Amenity not found.");
    }

    const parsed = amenityInputSchema.parse(req.body);
    if (!mongoose.isValidObjectId(parsed.categoryId)) {
      throw new BadRequestError("Please select a valid amenity category.");
    }

    const [existing, category] = await Promise.all([
      Amenity.findById(id),
      AmenityCategory.findById(parsed.categoryId).lean(),
    ]);
    if (!existing) {
      throw new NotFoundError("Amenity not found.");
    }
    if (!category) {
      throw new BadRequestError("Selected amenity category does not exist.");
    }

    const previousPublicId = existing.icon?.publicId;
    existing.name = parsed.name;
    existing.description = parsed.description;
    existing.categoryId = category._id;
    existing.icon = {
      ...parsed.icon,
      alt: parsed.icon.alt || parsed.name,
    };
    existing.showOnHome = parsed.showOnHome;
    existing.isVisible = parsed.isVisible;
    if (parsed.sortOrder !== undefined) {
      existing.sortOrder = parsed.sortOrder;
    }

    await existing.save();
    await markMediaAttached([parsed.icon.publicId]);

    if (previousPublicId && previousPublicId !== parsed.icon.publicId) {
      await safelyDeleteUnreferencedAssets([previousPublicId]);
    }

    res.json({ amenity: serializeAmenity(existing, category.name) });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id || "");
    if (!mongoose.isValidObjectId(id)) {
      throw new NotFoundError("Amenity not found.");
    }

    const deleted = await Amenity.findByIdAndDelete(id);
    if (!deleted) {
      throw new NotFoundError("Amenity not found.");
    }

    if (deleted.icon?.publicId) {
      await safelyDeleteUnreferencedAssets([deleted.icon.publicId]);
    }

    res.json({ ok: true });
  })
);

export default router;
