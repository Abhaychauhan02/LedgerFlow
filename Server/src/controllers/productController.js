import { supabase } from "../config/supabase.js";
import { mapLotsWithMetrics } from "../utils/lotMetrics.js";
import { isMissingTableError } from "../utils/tableErrors.js";
import { getErrorStatus, requireText } from "../utils/validation.js";

const FALLBACK_PRODUCT = {
  id: "default",
  name: "Chocolate",
  description: "Default LedgerFlow product",
};

function lotBelongsToProduct(lot, productId) {
  if (productId === FALLBACK_PRODUCT.id) return true;
  return String(lot.product_id ?? "") === String(productId);
}

function summarizeLots(lots) {
  return lots.reduce(
    (summary, lot) => ({
      revenue: summary.revenue + Number(lot.revenue ?? 0),
      sales: summary.sales + Number(lot.sold_kg ?? 0),
      expenses: summary.expenses + Number(lot.total_expenses ?? 0),
      investments: summary.investments + Number(lot.total_investment ?? 0),
      profit: summary.profit + Number(lot.profit ?? 0),
      stock: summary.stock + Number(lot.purchased_kg ?? 0),
      remainingInventory: summary.remainingInventory + Number(lot.remaining_kg ?? 0),
      totalLots: summary.totalLots + 1,
    }),
    {
      revenue: 0,
      sales: 0,
      expenses: 0,
      investments: 0,
      profit: 0,
      stock: 0,
      remainingInventory: 0,
      totalLots: 0,
    }
  );
}

export const getProducts = async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error && isMissingTableError(error)) {
      return res.status(200).json({
        success: true,
        data: [FALLBACK_PRODUCT],
      });
    }

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    res.status(200).json({
      success: true,
      data: data?.length ? data : [FALLBACK_PRODUCT],
    });
  } catch (err) {
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};

export const createProduct = async (req, res) => {
  try {
    const name = requireText(req.body.name, "Product name");
    const description = String(req.body.description ?? "").trim();

    const { data, error } = await supabase
      .from("products")
      .insert([{ name, description }])
      .select()
      .single();

    if (error && isMissingTableError(error)) {
      return res.status(503).json({
        success: false,
        error: "The products table is not ready yet. Apply the database migration first.",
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

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updatePayload = {
      ...(req.body.name !== undefined ? { name: requireText(req.body.name, "Product name") } : {}),
      ...(req.body.description !== undefined ? { description: String(req.body.description ?? "").trim() } : {}),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("products")
      .update(updatePayload)
      .eq("id", id)
      .select()
      .single();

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

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { data: lots, error: lotsError } = await supabase
      .from("lots")
      .select("id")
      .eq("product_id", id);

    if (lotsError) {
      return res.status(400).json({
        success: false,
        error: lotsError.message,
      });
    }

    if ((lots?.length ?? 0) > 0) {
      return res.status(400).json({
        success: false,
        error: "This product already contains lots and cannot be deleted.",
      });
    }

    const { data, error } = await supabase
      .from("products")
      .delete()
      .eq("id", id)
      .select()
      .single();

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

export const getProductDashboard = async (req, res) => {
  try {
    const { id } = req.params;
    const [
      { data: products, error: productsError },
      { data: lots, error: lotsError },
      { data: sales, error: salesError },
      { data: expenses, error: expensesError },
      { data: investments, error: investmentsError },
    ] = await Promise.all([
      supabase.from("products").select("*"),
      supabase.from("lots").select("*").order("created_at", { ascending: false }),
      supabase.from("sales").select("*"),
      supabase.from("expenses").select("*"),
      supabase.from("investments").select("*"),
    ]);

    if (
      (productsError && !isMissingTableError(productsError)) ||
      lotsError ||
      salesError ||
      expensesError ||
      (investmentsError && !isMissingTableError(investmentsError))
    ) {
      return res.status(400).json({
        success: false,
        error:
          productsError?.message ||
          lotsError?.message ||
          salesError?.message ||
          expensesError?.message ||
          investmentsError?.message,
      });
    }

    const product = isMissingTableError(productsError)
      ? FALLBACK_PRODUCT
      : (products ?? []).find((item) => String(item.id) === String(id));

    if (!product && id !== FALLBACK_PRODUCT.id) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }

    const productLots = (lots ?? []).filter((lot) => lotBelongsToProduct(lot, id));
    const lotIds = new Set(productLots.map((lot) => String(lot.id)));
    const productSales = (sales ?? []).filter((sale) => lotIds.has(String(sale.lot_id)));
    const productExpenses = (expenses ?? []).filter((expense) => lotIds.has(String(expense.lot_id)));
    const productInvestments = isMissingTableError(investmentsError)
      ? []
      : (investments ?? []).filter((investment) => lotIds.has(String(investment.lot_id)));
    const lotsWithMetrics = mapLotsWithMetrics(productLots, productSales, productExpenses);

    res.status(200).json({
      success: true,
      product: product ?? FALLBACK_PRODUCT,
      summary: summarizeLots(lotsWithMetrics),
      lots: lotsWithMetrics,
      sales: productSales,
      expenses: productExpenses,
      investments: productInvestments,
    });
  } catch (err) {
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};

