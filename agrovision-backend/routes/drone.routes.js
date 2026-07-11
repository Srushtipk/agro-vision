const express = require("express");
const multer = require("multer");
const router = express.Router();
const {
  analyzeNDVI,
  analyzeDrone,
  generateDroneReport,
} = require("../controllers/drone.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const upload = multer({ dest: "uploads/" });

/**
 * POST /api/drone/analyze-drone
 *
 * Unified drone analysis endpoint
 * - Sends image to Flask microservice for SAM segmentation
 * - Generates AI report using Gemini
 *
 * Headers:
 *   Authorization: Bearer <JWT token>
 *
 * Body (multipart/form-data):
 *   image: File (required - drone image)
 *   lat: number (optional - latitude)
 *   lon: number (optional - longitude)
 *   cropType: string (optional - e.g., "Wheat", "Rice")
 *   area: number (optional - field area in hectares)
 *
 * Response:
 *   200: Full analysis with segmentation + AI report
 *   400: Validation error
 *   401: Unauthorized
 *   502: Flask service unavailable
 */
router.post(
  "/analyze-drone",
  authMiddleware,
  upload.single("image"),
  analyzeDrone
);

/**
 * POST /api/drone/generate-drone-report
 *
 * Generate AI report from segmentation data
 *
 * Headers:
 *   Authorization: Bearer <JWT token>
 *
 * Body (application/json):
 *   segmentation_json: object (required - segmentation summary)
 *   image_base64: string (optional - base64 encoded image)
 *   location: object (optional - { lat, lon })
 *
 * Response:
 *   200: AI-generated report
 *   400: Validation error
 *   401: Unauthorized
 *   500: Report generation failed
 */
router.post("/generate-drone-report", authMiddleware, generateDroneReport);

/**
 * POST /api/drone/ndvi
 *
 * Legacy NDVI analysis endpoint (backward compatibility)
 */
router.post("/ndvi", authMiddleware, upload.single("image"), analyzeNDVI);

module.exports = router;
