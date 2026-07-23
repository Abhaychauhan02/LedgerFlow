import express from "express";
import {
  closeLot,
  createLot,
  deleteLot,
  getCurrentLot,
  getAllLots,
  updateLot,
} from "../controllers/lotController.js";
const router = express.Router();

router.post("/", createLot);
router.get("/", getAllLots);
router.put("/:id", updateLot);
router.patch("/:id/close", closeLot);
router.delete("/:id", deleteLot);
router.get("/current", getCurrentLot);
export default router;
