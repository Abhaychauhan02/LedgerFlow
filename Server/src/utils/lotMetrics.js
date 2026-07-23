export const PARTNER_COUNT = 3;

export const toNumber = (value) => Number(value ?? 0);

export function calculateLotMetrics(lot, sales = [], expenses = []) {
  const investment = toNumber(lot.total_investment);
  const purchasedKg = toNumber(lot.purchased_kg);
  const soldKg = toNumber(lot.sold_kg);
  const remainingKg = Math.max(purchasedKg - soldKg, 0);

  const revenue = sales.reduce((total, sale) => total + toNumber(sale.amount), 0);
  const totalExpenses = expenses.reduce(
    (total, expense) => total + toNumber(expense.amount),
    0
  );
  const profit = revenue - investment - totalExpenses;

  return {
    ...lot,
    total_investment: investment,
    purchased_kg: purchasedKg,
    sold_kg: soldKg,
    remaining_kg: remainingKg,
    revenue,
    total_expenses: totalExpenses,
    profit,
    partnerShare: profit / PARTNER_COUNT,
  };
}

export function mapLotsWithMetrics(lots = [], sales = [], expenses = []) {
  return lots
    .map((lot) => {
    const lotSales = sales.filter((sale) => sale.lot_id === lot.id);
    const lotExpenses = expenses.filter((expense) => expense.lot_id === lot.id);

    return calculateLotMetrics(lot, lotSales, lotExpenses);
    })
    .sort((left, right) => {
      if (left.status === "Running" && right.status !== "Running") return -1;
      if (right.status === "Running" && left.status !== "Running") return 1;

      const leftTime = new Date(left.created_at ?? 0).getTime();
      const rightTime = new Date(right.created_at ?? 0).getTime();

      return rightTime - leftTime;
    });
}

export async function refreshLotAggregates(supabase, lotId) {
  const [{ data: lot, error: lotError }, { data: sales, error: salesError }, { data: expenses, error: expensesError }] =
    await Promise.all([
      supabase.from("lots").select("*").eq("id", lotId).single(),
      supabase.from("sales").select("*").eq("lot_id", lotId),
      supabase.from("expenses").select("*").eq("lot_id", lotId),
    ]);

  if (lotError || salesError || expensesError) {
    throw new Error(lotError?.message || salesError?.message || expensesError?.message);
  }

  const soldKg = (sales ?? []).reduce((total, sale) => total + toNumber(sale.quantity), 0);
  const remainingKg = Math.max(toNumber(lot.purchased_kg) - soldKg, 0);

  const { data: updatedLot, error: updateError } = await supabase
    .from("lots")
    .update({
      sold_kg: soldKg,
      remaining_kg: remainingKg,
    })
    .eq("id", lotId)
    .select("*")
    .single();

  if (updateError) {
    throw new Error(updateError.message);
  }

  return calculateLotMetrics(updatedLot, sales ?? [], expenses ?? []);
}
