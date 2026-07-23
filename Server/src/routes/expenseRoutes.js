import express from "express";
import {
  addExpense,
  deleteExpense,
  getAllExpenses,
  updateExpense,
} from "../controllers/expenseController.js";
const router = express.Router();

router.post("/", addExpense);
router.get("/", getAllExpenses);
router.put("/:id", updateExpense);
router.delete("/:id", deleteExpense);

export default router;
