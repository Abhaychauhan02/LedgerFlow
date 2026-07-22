import express from "express";
import { addExpense, getAllExpenses } from "../controllers/expenseController.js";
const router = express.Router();

router.post("/", addExpense);
router.get("/", getAllExpenses);

export default router;