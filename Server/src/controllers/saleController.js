import { supabase } from "../config/supabase.js";
import { refreshLotAggregates } from "../utils/lotMetrics.js";

export const addSale = async (req, res) => {
  try {
    const { seller, quantity, rate, notes, lot_id } = req.body;
    const saleQuantity = Number(quantity);
    const saleRate = Number(rate);
    const amount = saleQuantity * saleRate;

    const { data, error } = await supabase
      .from("sales")
      .insert([
        {
          seller,
          quantity: saleQuantity,
          rate: saleRate,
          amount,
          notes,
          lot_id,
        },
      ])
      .select();

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    await refreshLotAggregates(supabase, lot_id);

    res.json({
      success: true,
      data,
    });
  } catch (err) {
    res.status(500).json({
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
    res.status(500).json({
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

    const nextQuantity = Number(quantity ?? existingSale.quantity);
    const nextRate = Number(rate ?? existingSale.rate ?? 0);
    const amount = nextQuantity * nextRate;

    const { data, error } = await supabase
      .from("sales")
      .update({
        seller: seller ?? existingSale.seller,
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
    res.status(500).json({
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
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};
