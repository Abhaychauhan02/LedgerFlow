import { supabase } from "../config/supabase.js";
import { mapLotsWithMetrics } from "../utils/lotMetrics.js";

export const createLot = async (req, res) => {
  try {
    const { lot_name, total_investment, purchased_kg, selling_price } = req.body;

    const { error: closeError } = await supabase
      .from("lots")
      .update({ status: "Closed" })
      .eq("status", "Running");

    if (closeError) {
      return res.status(400).json({
        success: false,
        error: closeError.message,
      });
    }

    const { data, error } = await supabase
      .from("lots")
      .insert([
        {
          lot_name,
          total_investment,
          purchased_kg,
          sold_kg: 0,
          remaining_kg: purchased_kg,
          selling_price,
          status: "Running",
        },
      ])
      .select()
      .single();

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
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

export const getCurrentLot = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("lots")
      .select("*")
      .eq("status", "Running")
      .order("created_at", { ascending: false })
      .maybeSingle();

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    if (!data) {
      return res.status(404).json({
        success: false,
        error: "No running lot found",
      });
    }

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

export const getAllLots = async (req, res) => {
  try {
    const [{ data: lots, error: lotsError }, { data: sales, error: salesError }, { data: expenses, error: expensesError }] =
      await Promise.all([
        supabase.from("lots").select("*").order("created_at", { ascending: false }),
        supabase.from("sales").select("*"),
        supabase.from("expenses").select("*"),
      ]);

    if (lotsError || salesError || expensesError) {
      return res.status(400).json({
        success: false,
        error: lotsError?.message || salesError?.message || expensesError?.message,
      });
    }

    res.status(200).json({
      success: true,
      data: mapLotsWithMetrics(lots ?? [], sales ?? [], expenses ?? []),
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};
