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
  return lots.map((lot) => {
    const lotSales = sales.filter((sale) => sale.lot_id === lot.id);
    const lotExpenses = expenses.filter((expense) => expense.lot_id === lot.id);

    return calculateLotMetrics(lot, lotSales, lotExpenses);
  });
}
