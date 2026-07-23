import express from "express";
import {
  addInvestment,
  deleteInvestment,
  getAllInvestments,
  updateInvestment,
} from "../controllers/investmentController.js";

const router = express.Router();

router.post("/", addInvestment);
router.get("/", getAllInvestments);
router.put("/:id", updateInvestment);
router.delete("/:id", deleteInvestment);

export default router;
