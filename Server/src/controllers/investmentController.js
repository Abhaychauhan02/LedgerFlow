import { supabase } from "../config/supabase.js";
import { isMissingTableError } from "../utils/tableErrors.js";
import { getErrorStatus, parsePositiveNumber, requireText } from "../utils/validation.js";

async function updateLotInvestment(lotId, delta) {
  const { data: lot, error: lotError } = await supabase
    .from("lots")
    .select("*")
    .eq("id", lotId)
    .single();

  if (lotError) {
    throw new Error(lotError.message);
  }

  const nextInvestment = Math.max(Number(lot.total_investment ?? 0) + Number(delta), 0);

  const { error: updateError } = await supabase
    .from("lots")
    .update({ total_investment: nextInvestment })
    .eq("id", lotId);

  if (updateError) {
    throw new Error(updateError.message);
  }
}

export const addInvestment = async (req, res) => {
  try {
    const { partner, amount, lot_id } = req.body;
    const investor = requireText(partner, "Partner");
    const investmentAmount = parsePositiveNumber(amount, "Investment amount");
    const lotId = requireText(lot_id, "Lot");

    const { data, error } = await supabase
      .from("investments")
      .insert([
        {
          partner: investor,
          amount: investmentAmount,
          lot_id: lotId,
        },
      ])
      .select();

    if (error) {
      if (isMissingTableError(error)) {
        return res.status(503).json({
          success: false,
          error: "The investments table is not ready yet. Apply the database migration first.",
        });
      }

      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    await updateLotInvestment(lotId, investmentAmount);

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

export const getAllInvestments = async (req, res) => {
  try {
    const lotId = req.query.lot_id;
    let query = supabase.from("investments").select("*");

    if (lotId) {
      query = query.eq("lot_id", lotId);
    }

    const { data, error } = await query.order("investment_date", { ascending: false });

    if (error && isMissingTableError(error)) {
      return res.status(200).json({
        success: true,
        data: [],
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
      data,
    });
  } catch (err) {
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};

export const updateInvestment = async (req, res) => {
  try {
    const { id } = req.params;
    const { partner, amount } = req.body;

    const { data: existingInvestment, error: existingError } = await supabase
      .from("investments")
      .select("*")
      .eq("id", id)
      .single();

    if (existingError && isMissingTableError(existingError)) {
      return res.status(503).json({
        success: false,
        error: "The investments table is not ready yet. Apply the database migration first.",
      });
    }

    if (existingError) {
      return res.status(404).json({
        success: false,
        error: existingError.message,
      });
    }

    const nextAmount = parsePositiveNumber(amount ?? existingInvestment.amount, "Investment amount");
    const { data, error } = await supabase
      .from("investments")
      .update({
        partner: partner !== undefined ? requireText(partner, "Partner") : existingInvestment.partner,
        amount: nextAmount,
      })
      .eq("id", id)
      .select();

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    const delta = nextAmount - Number(existingInvestment.amount);
    await updateLotInvestment(existingInvestment.lot_id, delta);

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

export const deleteInvestment = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: investment, error: investmentError } = await supabase
      .from("investments")
      .select("*")
      .eq("id", id)
      .single();

    if (investmentError && isMissingTableError(investmentError)) {
      return res.status(503).json({
        success: false,
        error: "The investments table is not ready yet. Apply the database migration first.",
      });
    }

    if (investmentError) {
      return res.status(404).json({
        success: false,
        error: investmentError.message,
      });
    }

    const { error: deleteError } = await supabase
      .from("investments")
      .delete()
      .eq("id", id);

    if (deleteError) {
      return res.status(400).json({
        success: false,
        error: deleteError.message,
      });
    }

    await updateLotInvestment(investment.lot_id, -Number(investment.amount));

    res.status(200).json({
      success: true,
      data: [investment],
    });
  } catch (err) {
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};
