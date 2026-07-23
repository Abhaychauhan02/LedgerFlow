import express from "express";
import {
  createLoan,
  createWithdrawal,
  getLoans,
  getWallets,
  getWithdrawals,
} from "../controllers/accountingController.js";

const router = express.Router();

router.get("/wallets", getWallets);
router.get("/withdrawals", getWithdrawals);
router.post("/withdrawals", createWithdrawal);
router.get("/loans", getLoans);
router.post("/loans", createLoan);

export default router;
