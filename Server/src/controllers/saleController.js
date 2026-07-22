import { supabase } from "../config/supabase.js";

export const addSale = async (req, res) => {
  try {
    const { seller, quantity, rate, notes, lot_id } = req.body;
    const saleQuantity = Number(quantity);
    const saleRate = Number(rate);
    const amount = saleQuantity * saleRate;

    const { data: lot, error: lotError } = await supabase
      .from("lots")
      .select("*")
      .eq("id", lot_id)
      .single();

    if (lotError) {
      return res.status(400).json({
        success: false,
        error: lotError.message,
      });
    }

    const nextSoldKg = Number(lot.sold_kg) + saleQuantity;
    const nextRemainingKg = Math.max(Number(lot.purchased_kg) - nextSoldKg, 0);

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

    const { error: updateError } = await supabase
      .from("lots")
      .update({
        sold_kg: nextSoldKg,
        remaining_kg: nextRemainingKg,
      })
      .eq("id", lot_id);

    if (updateError) {
      return res.status(400).json({
        success: false,
        error: updateError.message,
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

    const { data: lot, error: lotError } = await supabase
      .from("lots")
      .select("*")
      .eq("id", sale.lot_id)
      .single();

    if (lotError) {
      return res.status(400).json({
        success: false,
        error: lotError.message,
      });
    }

    const nextSoldKg = Math.max(Number(lot.sold_kg) - Number(sale.quantity), 0);
    const nextRemainingKg = Math.max(Number(lot.purchased_kg) - nextSoldKg, 0);

    const { error: deleteError } = await supabase
      .from("sales")
      .delete()
      .eq("id", id);

    if (deleteError) {
      return res.status(400).json({
        success: false,
        error: deleteError.message,
      });
    }

    const { error: updateError } = await supabase
      .from("lots")
      .update({
        sold_kg: nextSoldKg,
        remaining_kg: nextRemainingKg,
      })
      .eq("id", sale.lot_id);

    if (updateError) {
      return res.status(400).json({
        success: false,
        error: updateError.message,
      });
    }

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
