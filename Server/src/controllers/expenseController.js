import { supabase } from "../config/supabase.js";
import { getErrorStatus, parsePositiveNumber, requireText } from "../utils/validation.js";

export const addExpense = async (req, res) => {
  try {
    const { expense_name, amount, notes, lot_id } = req.body;
    const expenseName = requireText(expense_name, "Expense name");
    const expenseAmount = parsePositiveNumber(amount, "Expense amount");
    const lotId = requireText(lot_id, "Lot");

    const { data, error } = await supabase
      .from("expenses")
      .insert([
        {
          expense_name: expenseName,
          amount: expenseAmount,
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

export const getAllExpenses = async (req, res) => {
  try {
    const lotId = req.query.lot_id;
    let query = supabase.from("expenses").select("*");

    if (lotId) {
      query = query.eq("lot_id", lotId);
    }

    const { data, error } = await query.order("expense_date", { ascending: false });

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

export const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { expense_name, amount, notes } = req.body;

    const { data: existingExpense, error: existingError } = await supabase
      .from("expenses")
      .select("*")
      .eq("id", id)
      .single();

    if (existingError) {
      return res.status(404).json({
        success: false,
        error: existingError.message,
      });
    }

    const { data, error } = await supabase
      .from("expenses")
      .update({
        expense_name: expense_name !== undefined ? requireText(expense_name, "Expense name") : existingExpense.expense_name,
        amount: parsePositiveNumber(amount ?? existingExpense.amount, "Expense amount"),
        notes: notes ?? existingExpense.notes,
      })
      .eq("id", id)
      .select();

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

export const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: expense, error: expenseError } = await supabase
      .from("expenses")
      .select("*")
      .eq("id", id)
      .single();

    if (expenseError) {
      return res.status(404).json({
        success: false,
        error: expenseError.message,
      });
    }

    const { error: deleteError } = await supabase.from("expenses").delete().eq("id", id);

    if (deleteError) {
      return res.status(400).json({
        success: false,
        error: deleteError.message,
      });
    }

    res.status(200).json({
      success: true,
      data: [expense],
    });
  } catch (err) {
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};
