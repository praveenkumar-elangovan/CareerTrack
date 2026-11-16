
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  addApplication,
  getMyApplications,
  updateApplication,
  deleteApplication
} from "../controllers/applicationController.js";

const router = express.Router();

// All application routes require authentication
router.use(authMiddleware);

router.post("/", addApplication);
router.get("/", getMyApplications);
router.put("/:id", updateApplication);
router.delete("/:id", deleteApplication);

export default router;
