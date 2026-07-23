import { supabase } from "../config/supabase.js";
import { calculateLotMetrics, mapLotsWithMetrics } from "../utils/lotMetrics.js";
import { isMissingTableError } from "../utils/tableErrors.js";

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

    res.status(200).json({
      success: true,
      currentLot,
      sales: runningLotSales,
      expenses: runningLotExpenses,
      investments: isMissingTableError(investmentsError)
        ? []
        : (investments ?? []).filter((investment) => investment.lot_id === runningLot.id),
      summary: {
        investment: currentLot.total_investment,
        revenue: currentLot.revenue,
        expenses: currentLot.total_expenses,
        profit: currentLot.profit,
        partnerShare: currentLot.partnerShare,
      },
      lots: mapLotsWithMetrics(allLots, sales ?? [], expenses ?? []),
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};
