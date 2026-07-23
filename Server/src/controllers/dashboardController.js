import { supabase } from "../config/supabase.js";
import { calculateLotMetrics, mapLotsWithMetrics } from "../utils/lotMetrics.js";
import { isMissingTableError } from "../utils/tableErrors.js";
import { getErrorStatus } from "../utils/validation.js";

export const getDashboard = async (req, res) => {
  try {
    const [{ data: lots, error: lotsError }, { data: sales, error: salesError }, { data: expenses, error: expensesError }, { data: investments, error: investmentsError }] =
      await Promise.all([
        supabase.from("lots").select("*").order("created_at", { ascending: false }),
        supabase.from("sales").select("*"),
        supabase.from("expenses").select("*"),
        supabase.from("investments").select("*"),
      ]);

    if (lotsError || salesError || expensesError || (investmentsError && !isMissingTableError(investmentsError))) {
      return res.status(400).json({
        success: false,
        error:
          lotsError?.message ||
          salesError?.message ||
          expensesError?.message ||
          investmentsError?.message,
      });
    }

    const allLots = lots ?? [];
    const runningLot = allLots.find((lot) => lot.status === "Running");

    if (!runningLot) {
      return res.status(404).json({
        success: false,
        error: "No running lot found",
      });
    }

    const runningLotSales = (sales ?? []).filter((sale) => sale.lot_id === runningLot.id);
    const runningLotExpenses = (expenses ?? []).filter(
      (expense) => expense.lot_id === runningLot.id
    );
    const currentLot = calculateLotMetrics(
      runningLot,
      runningLotSales,
      runningLotExpenses
    );
    const lotsWithMetrics = mapLotsWithMetrics(allLots, sales ?? [], expenses ?? []);
    const businessSummary = lotsWithMetrics.reduce(
      (summary, lot) => ({
        investment: summary.investment + Number(lot.total_investment ?? 0),
        revenue: summary.revenue + Number(lot.revenue ?? 0),
        expenses: summary.expenses + Number(lot.total_expenses ?? 0),
        profit: summary.profit + Number(lot.profit ?? 0),
        purchasedStock: summary.purchasedStock + Number(lot.purchased_kg ?? 0),
        soldStock: summary.soldStock + Number(lot.sold_kg ?? 0),
        remainingStock: summary.remainingStock + Number(lot.remaining_kg ?? 0),
      }),
      {
        investment: 0,
        revenue: 0,
        expenses: 0,
        profit: 0,
        purchasedStock: 0,
        soldStock: 0,
        remainingStock: 0,
      }
    );

    res.status(200).json({
      success: true,
      currentLot,
      sales: runningLotSales,
      expenses: runningLotExpenses,
      investments: isMissingTableError(investmentsError)
        ? []
        : (investments ?? []).filter((investment) => investment.lot_id === runningLot.id),
      summary: {
        investment: businessSummary.investment,
        revenue: businessSummary.revenue,
        expenses: businessSummary.expenses,
        profit: businessSummary.profit,
        partnerShare: businessSummary.profit / 3,
        purchasedStock: businessSummary.purchasedStock,
        soldStock: businessSummary.soldStock,
        remainingStock: businessSummary.remainingStock,
      },
      lots: lotsWithMetrics,
    });
  } catch (err) {
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};
