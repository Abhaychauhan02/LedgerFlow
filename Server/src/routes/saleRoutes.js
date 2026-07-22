import express from "express";
import { addSale, getAllSales } from "../controllers/saleController.js";
const router = express.Router();

router.post("/", addSale);
router.get("/", getAllSales);

export default router;