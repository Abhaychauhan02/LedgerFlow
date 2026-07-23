import { supabase } from "../config/supabase.js";
import { isMissingTableError } from "../utils/tableErrors.js";
import { getErrorStatus, parsePositiveNumber, requireText, ValidationError } from "../utils/validation.js";

const DEFAULT_PARTNERS = ["Abhay Chauhan", "Payal Tiwari", "Utkarsh Bhardwaj"];

function toNumber(value) {
  return Number(value ?? 0);
}

function buildWallets(partners, investments, sales, expenses, withdrawals) {
  const revenue = (sales ?? []).reduce((total, sale) => total + toNumber(sale.amount), 0);
  const totalExpenses = (expenses ?? []).reduce((total, expense) => total + toNumber(expense.amount), 0);
  const distributableCash = Math.max(revenue - totalExpenses, 0);
  const totalInvestment = (investments ?? []).reduce((total, investment) => total + toNumber(investment.amount), 0);
  const profitPool = Math.max(distributableCash - totalInvestment, 0);
  const equalProfitShare = partners.length > 0 ? profitPool / partners.length : 0;

  return partners.map((partner) => {
    const investment = (investments ?? [])
      .filter((entry) => entry.partner === partner)
      .reduce((total, entry) => total + toNumber(entry.amount), 0);
    const investmentReturned = totalInvestment > 0
      ? Math.min(investment, distributableCash * (investment / totalInvestment))
      : 0;
    const withdrawn = (withdrawals ?? [])
      .filter((entry) => entry.partner === partner)
      .reduce((total, entry) => total + toNumber(entry.amount), 0);
    const remainingInvestment = Math.max(investment - investmentReturned, 0);
    const walletBalance = investmentReturned + equalProfitShare - withdrawn;

    return {
      partner,
      investment,
      investmentReturned,
      remainingInvestment,
      profitShare: equalProfitShare,
      withdrawals: withdrawn,
      walletBalance,
    };
  });
}

async function getPartners() {
  const { data, error } = await supabase
    .from("business_settings")
    .select("partner_names")
    .eq("id", "ledgerflow")
    .maybeSingle();

  if (error && !isMissingTableError(error)) {
    throw new Error(error.message);
  }

  return Array.isArray(data?.partner_names) ? data.partner_names : DEFAULT_PARTNERS;
}

async function getWalletData() {
  const [
    partners,
    { data: investments, error: investmentsError },
    { data: sales, error: salesError },
    { data: expenses, error: expensesError },
    { data: withdrawals, error: withdrawalsError },
  ] = await Promise.all([
    getPartners(),
    supabase.from("investments").select("*"),
    supabase.from("sales").select("*"),
    supabase.from("expenses").select("*"),
    supabase.from("withdrawals").select("*"),
  ]);

  if (
    (investmentsError && !isMissingTableError(investmentsError)) ||
    salesError ||
    expensesError ||
    (withdrawalsError && !isMissingTableError(withdrawalsError))
  ) {
    throw new Error(
      investmentsError?.message ||
      salesError?.message ||
      expensesError?.message ||
      withdrawalsError?.message
    );
  }

  return buildWallets(
    partners,
    isMissingTableError(investmentsError) ? [] : investments ?? [],
    sales ?? [],
    expenses ?? [],
    isMissingTableError(withdrawalsError) ? [] : withdrawals ?? []
  );
}

export const getWallets = async (_req, res) => {
  try {
    const data = await getWalletData();

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};

export const createWithdrawal = async (req, res) => {
  try {
    const partner = requireText(req.body.partner, "Partner");
    const amount = parsePositiveNumber(req.body.amount, "Withdrawal amount");
    const notes = String(req.body.notes ?? "").trim();
    const withdrawalDate = req.body.date ?? new Date().toISOString();
    const wallet = (await getWalletData()).find((entry) => entry.partner === partner);

    if (!wallet) {
      throw new ValidationError("Partner not found.");
    }

    if (amount > wallet.walletBalance) {
      throw new ValidationError("Withdrawal amount cannot exceed wallet balance.");
    }

    const walletBalanceAfter = wallet.walletBalance - amount;
    const { data, error } = await supabase
      .from("withdrawals")
      .insert([
        {
          partner,
          amount,
          notes,
          withdrawal_date: withdrawalDate,
          wallet_balance_after: walletBalanceAfter,
        },
      ])
      .select()
      .single();

    if (error && isMissingTableError(error)) {
      return res.status(503).json({
        success: false,
        error: "The withdrawals table is not ready yet. Apply the database migration first.",
      });
    }

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    res.status(201).json({
      success: true,
      data,
    });
  } catch (err) {
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};

export const getWithdrawals = async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from("withdrawals")
      .select("*")
      .order("withdrawal_date", { ascending: false });

    if (error && isMissingTableError(error)) {
      return res.status(200).json({ success: true, data: [] });
    }

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};

export const createLoan = async (req, res) => {
  try {
    const lender = requireText(req.body.lender, "Lender");
    const borrower = requireText(req.body.borrower, "Borrower");
    const amount = parsePositiveNumber(req.body.amount, "Loan amount");

    if (lender === borrower) {
      throw new ValidationError("Lender and borrower must be different partners.");
    }

    const { data, error } = await supabase
      .from("internal_loans")
      .insert([
        {
          lender,
          borrower,
          amount,
          outstanding_balance: amount,
          loan_date: req.body.date ?? new Date().toISOString(),
          notes: String(req.body.notes ?? "").trim(),
        },
      ])
      .select()
      .single();

    if (error && isMissingTableError(error)) {
      return res.status(503).json({
        success: false,
        error: "The internal loans table is not ready yet. Apply the database migration first.",
      });
    }

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    res.status(201).json({
      success: true,
      data,
    });
  } catch (err) {
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};

export const getLoans = async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from("internal_loans")
      .select("*")
      .order("loan_date", { ascending: false });

    if (error && isMissingTableError(error)) {
      return res.status(200).json({ success: true, data: [] });
    }

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};
