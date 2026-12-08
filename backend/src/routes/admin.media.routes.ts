import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import {
  requireAdminAuth,
  requireCsrfProtection,
  type AuthenticatedAdminRequest,
} from "../middleware/auth.js";
import {
  MAX_IMAGE_BYTES,
  safelyDeleteUnreferencedAssets,
  uploadImageBuffer,
} from "../services/media.service.js";
import { asyncHandler, BadRequestError } from "../utils/errors.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_BYTES,
    files: 1,
  },
});

const cleanupSchema = z.object({
  publicIds: z.array(z.string().trim().min(1).max(300)).max(20),
});

router.use(requireAdminAuth, requireCsrfProtection);

router.post(
  "/upload",
  upload.single("file"),
  asyncHandler(async (req: AuthenticatedAdminRequest, res) => {
    if (!req.file) {
      throw new BadRequestError("Please select an image file to upload.");
    }

    const uploaded = await uploadImageBuffer({
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
      adminId: req.admin!._id.toString(),
    });

    res.status(201).json({ image: uploaded });
  })
);

router.post(
  "/cleanup",
  asyncHandler(async (req: AuthenticatedAdminRequest, res) => {
    const { publicIds } = cleanupSchema.parse(req.body);
    const result = await safelyDeleteUnreferencedAssets(publicIds, {
      onlyUnattached: true,
      adminId: req.admin!._id.toString(),
    });
    res.json({ deleted: result.deleted });
  })
);

export default router;
