import express from "express";
import { createLot, getCurrentLot, getAllLots } from "../controllers/lotController.js";
const router = express.Router();

router.post("/", createLot);
router.get("/", getAllLots);
router.get("/current", getCurrentLot);
export default router;