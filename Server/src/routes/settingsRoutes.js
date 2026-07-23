import express from "express";
import {
  deleteAllData,
  getSettings,
  updateSettings,
} from "../controllers/settingsController.js";

const router = express.Router();

router.get("/", getSettings);
router.put("/", updateSettings);
router.delete("/data", deleteAllData);

export default router;

