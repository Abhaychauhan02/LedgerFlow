import { supabase } from "../config/supabase.js";
import { mapLotsWithMetrics } from "../utils/lotMetrics.js";
import { isMissingTableError } from "../utils/tableErrors.js";

async function fetchLotHistory() {
  const [{ data: lots, error: lotsError }, { data: sales, error: salesError }, { data: expenses, error: expensesError }] =
    await Promise.all([
      supabase.from("lots").select("*").order("created_at", { ascending: false }),
      supabase.from("sales").select("*"),
      supabase.from("expenses").select("*"),
    ]);

  if (lotsError || salesError || expensesError) {
    throw new Error(lotsError?.message || salesError?.message || expensesError?.message);
  }

  return mapLotsWithMetrics(lots ?? [], sales ?? [], expenses ?? []);
}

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
          total_investment: Number(total_investment),
          purchased_kg: Number(purchased_kg),
          sold_kg: 0,
          remaining_kg: Number(purchased_kg),
          selling_price: Number(selling_price),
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

export const updateLot = async (req, res) => {
  try {
    const { id } = req.params;
    const { lot_name, total_investment, purchased_kg, selling_price, status } = req.body;

    if (status === "Running") {
      const { error: closeError } = await supabase
        .from("lots")
        .update({ status: "Closed" })
        .eq("status", "Running")
        .neq("id", id);

      if (closeError) {
        return res.status(400).json({
          success: false,
          error: closeError.message,
        });
      }
    }

    const updatePayload = {
      ...(lot_name !== undefined ? { lot_name } : {}),
      ...(total_investment !== undefined ? { total_investment: Number(total_investment) } : {}),
      ...(purchased_kg !== undefined ? { purchased_kg: Number(purchased_kg) } : {}),
      ...(selling_price !== undefined ? { selling_price: Number(selling_price) } : {}),
      ...(status !== undefined ? { status } : {}),
    };

    const { data, error } = await supabase
      .from("lots")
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
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

export const closeLot = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("lots")
      .update({ status: "Closed" })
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
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

export const deleteLot = async (req, res) => {
  try {
    const { id } = req.params;

    const [{ data: sales, error: salesError }, { data: expenses, error: expensesError }, { data: investments, error: investmentsError }] =
      await Promise.all([
        supabase.from("sales").select("id").eq("lot_id", id),
        supabase.from("expenses").select("id").eq("lot_id", id),
        supabase.from("investments").select("id").eq("lot_id", id),
      ]);

    if (salesError || expensesError || (investmentsError && !isMissingTableError(investmentsError))) {
      return res.status(400).json({
        success: false,
        error: salesError?.message || expensesError?.message || investmentsError?.message,
      });
    }

    if ((sales?.length ?? 0) > 0 || (expenses?.length ?? 0) > 0) {
      return res.status(400).json({
        success: false,
        error: "A lot with sales or expenses cannot be deleted.",
      });
    }

    if (!isMissingTableError(investmentsError) && (investments?.length ?? 0) > 0) {
      const { error: investmentDeleteError } = await supabase
        .from("investments")
        .delete()
        .eq("lot_id", id);

      if (investmentDeleteError) {
        return res.status(400).json({
          success: false,
          error: investmentDeleteError.message,
        });
      }
    }

    const { data, error } = await supabase
      .from("lots")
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

export const getAllLots = async (_req, res) => {
  try {
    const data = await fetchLotHistory();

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
