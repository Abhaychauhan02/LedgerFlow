import { supabase } from "../config/supabase.js";
import { mapLotsWithMetrics } from "../utils/lotMetrics.js";
import { isMissingTableError } from "../utils/tableErrors.js";
import { getErrorStatus, parsePositiveNumber, parseNonNegativeNumber, requireText } from "../utils/validation.js";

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
    const lotName = requireText(lot_name, "Lot name");
    const investment = parsePositiveNumber(total_investment, "Investment");
    const purchasedKg = parsePositiveNumber(purchased_kg, "Purchased stock");
    const sellingPrice = selling_price !== undefined && selling_price !== null && selling_price !== ""
      ? parseNonNegativeNumber(selling_price, "Selling price")
      : 0;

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
          lot_name: lotName,
          total_investment: investment,
          purchased_kg: purchasedKg,
          sold_kg: 0,
          remaining_kg: purchasedKg,
          selling_price: sellingPrice,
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
    res.status(getErrorStatus(err)).json({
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
      ...(lot_name !== undefined ? { lot_name: requireText(lot_name, "Lot name") } : {}),
      ...(total_investment !== undefined ? { total_investment: parsePositiveNumber(total_investment, "Investment") } : {}),
      ...(purchased_kg !== undefined ? { purchased_kg: parsePositiveNumber(purchased_kg, "Purchased stock") } : {}),
      ...(selling_price !== undefined ? { selling_price: selling_price !== null && selling_price !== "" ? parseNonNegativeNumber(selling_price, "Selling price") : 0 } : {}),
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
    res.status(getErrorStatus(err)).json({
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
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};

export const resetCurrentLot = async (_req, res) => {
  try {
    const { data: lot, error: lotError } = await supabase
      .from("lots")
      .select("*")
      .eq("status", "Running")
      .order("created_at", { ascending: false })
      .maybeSingle();

    if (lotError) {
      return res.status(400).json({
        success: false,
        error: lotError.message,
      });
    }

    if (!lot) {
      return res.status(404).json({
        success: false,
        error: "No running lot found",
      });
    }

    const [{ error: salesError }, { error: expensesError }, { error: investmentsError }] =
      await Promise.all([
        supabase.from("sales").delete().eq("lot_id", lot.id),
        supabase.from("expenses").delete().eq("lot_id", lot.id),
        supabase.from("investments").delete().eq("lot_id", lot.id),
      ]);

    if (salesError || expensesError || (investmentsError && !isMissingTableError(investmentsError))) {
      return res.status(400).json({
        success: false,
        error: salesError?.message || expensesError?.message || investmentsError?.message,
      });
    }

    const { data, error } = await supabase
      .from("lots")
      .update({
        sold_kg: 0,
        remaining_kg: Number(lot.purchased_kg ?? 0),
      })
      .eq("id", lot.id)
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

export const deleteLot = async (req, res) => {
  try {
    const { id } = req.params;

    const [
      { data: targetLot, error: targetLotError },
      { data: sales, error: salesError },
      { data: expenses, error: expensesError },
      { data: investments, error: investmentsError },
    ] =
      await Promise.all([
        supabase.from("lots").select("*").eq("id", id).single(),
        supabase.from("sales").select("id").eq("lot_id", id),
        supabase.from("expenses").select("id").eq("lot_id", id),
        supabase.from("investments").select("id").eq("lot_id", id),
      ]);

    if (targetLotError || salesError || expensesError || (investmentsError && !isMissingTableError(investmentsError))) {
      return res.status(400).json({
        success: false,
        error: targetLotError?.message || salesError?.message || expensesError?.message || investmentsError?.message,
      });
    }

    const deletePromises = [];
    if ((sales?.length ?? 0) > 0) {
      deletePromises.push(supabase.from("sales").delete().eq("lot_id", id));
    }
    if ((expenses?.length ?? 0) > 0) {
      deletePromises.push(supabase.from("expenses").delete().eq("lot_id", id));
    }
    if (!isMissingTableError(investmentsError) && (investments?.length ?? 0) > 0) {
      deletePromises.push(supabase.from("investments").delete().eq("lot_id", id));
    }

    if (deletePromises.length > 0) {
      const results = await Promise.all(deletePromises);
      const deleteError = results.find((r) => r.error)?.error;
      if (deleteError) {
        return res.status(400).json({
          success: false,
          error: "Failed to delete associated transactions: " + deleteError.message,
        });
      }
    }

    const shouldPromoteLatestClosedLot = targetLot?.status === "Running";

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

    if (shouldPromoteLatestClosedLot) {
      const { data: nextLot, error: nextLotError } = await supabase
        .from("lots")
        .select("*")
        .eq("status", "Closed")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (nextLotError) {
        return res.status(400).json({
          success: false,
          error: nextLotError.message,
        });
      }

      if (nextLot) {
        const { error: promoteError } = await supabase
          .from("lots")
          .update({ status: "Running" })
          .eq("id", nextLot.id);

        if (promoteError) {
          return res.status(400).json({
            success: false,
            error: promoteError.message,
          });
        }
      }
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
    res.status(getErrorStatus(err)).json({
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
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};
