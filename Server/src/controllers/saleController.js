import { supabase } from "../config/supabase.js";
import { refreshLotAggregates } from "../utils/lotMetrics.js";
import { getErrorStatus, parsePositiveNumber, requireText, ValidationError } from "../utils/validation.js";

async function getAvailableStock(lotId, excludedSaleId = null) {
  const [{ data: lot, error: lotError }, { data: sales, error: salesError }] =
    await Promise.all([
      supabase.from("lots").select("*").eq("id", lotId).single(),
      supabase.from("sales").select("id, quantity").eq("lot_id", lotId),
    ]);

  if (lotError || salesError) {
    throw new Error(lotError?.message || salesError?.message);
  }

  const soldKg = (sales ?? [])
    .filter((sale) => String(sale.id) !== String(excludedSaleId ?? ""))
    .reduce((total, sale) => total + Number(sale.quantity ?? 0), 0);

  return Math.max(Number(lot.purchased_kg ?? 0) - soldKg, 0);
}

async function validateSaleStock(lotId, quantity, excludedSaleId = null) {
  const availableStock = await getAvailableStock(lotId, excludedSaleId);

  if (quantity > availableStock) {
    throw new ValidationError("Sale quantity cannot exceed available stock.");
  }
}

export const addSale = async (req, res) => {
  try {
    const { seller, quantity, rate, notes, lot_id } = req.body;
    const saleQuantity = parsePositiveNumber(quantity, "Sale quantity");
    const saleRate = parsePositiveNumber(rate, "Sale rate");
    const lotId = requireText(lot_id, "Lot");
    const saleSeller = requireText(seller, "Seller");
    const amount = saleQuantity * saleRate;

    await validateSaleStock(lotId, saleQuantity);

    const { data, error } = await supabase
      .from("sales")
      .insert([
        {
          seller: saleSeller,
          quantity: saleQuantity,
          rate: saleRate,
          amount,
          notes,
          lot_id: lotId,
        },
      ])
      .select();

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    await refreshLotAggregates(supabase, lotId);

    res.json({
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

export const getAllSales = async (req, res) => {
  try {
    const lotId = req.query.lot_id;
    let query = supabase.from("sales").select("*");

    if (lotId) {
      query = query.eq("lot_id", lotId);
    }

    const { data, error } = await query.order("sale_date", { ascending: false });

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    res.json({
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

export const updateSale = async (req, res) => {
  try {
    const { id } = req.params;
    const { seller, quantity, rate, notes } = req.body;

    const { data: existingSale, error: existingError } = await supabase
      .from("sales")
      .select("*")
      .eq("id", id)
      .single();

    if (existingError) {
      return res.status(404).json({
        success: false,
        error: existingError.message,
      });
    }

    const nextQuantity = parsePositiveNumber(quantity ?? existingSale.quantity, "Sale quantity");
    const nextRate = parsePositiveNumber(rate ?? existingSale.rate ?? 0, "Sale rate");
    const amount = nextQuantity * nextRate;

    await validateSaleStock(existingSale.lot_id, nextQuantity, id);

    const { data, error } = await supabase
      .from("sales")
      .update({
        seller: seller !== undefined ? requireText(seller, "Seller") : existingSale.seller,
        quantity: nextQuantity,
        rate: nextRate,
        amount,
        notes: notes ?? existingSale.notes,
      })
      .eq("id", id)
      .select();

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    await refreshLotAggregates(supabase, existingSale.lot_id);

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

export const deleteSale = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: sale, error: saleError } = await supabase
      .from("sales")
      .select("*")
      .eq("id", id)
      .single();

    if (saleError) {
      return res.status(404).json({
        success: false,
        error: saleError.message,
      });
    }

    const { error: deleteError } = await supabase.from("sales").delete().eq("id", id);

    if (deleteError) {
      return res.status(400).json({
        success: false,
        error: deleteError.message,
      });
    }

    await refreshLotAggregates(supabase, sale.lot_id);

    res.status(200).json({
      success: true,
      data: [sale],
    });
  } catch (err) {
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};
