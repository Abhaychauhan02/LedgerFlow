import { supabase } from "../config/supabase.js";
import { isMissingTableError } from "../utils/tableErrors.js";
import { getErrorStatus } from "../utils/validation.js";

const SETTINGS_ID = "ledgerflow";

const DEFAULT_SETTINGS = {
  id: SETTINGS_ID,
  business_name: "LedgerFlow",
  partner_names: ["Abhay Chauhan", "Payal Tiwari", "Utkarsh Bhardwaj"],
  currency: "INR",
};

async function clearTable(tableName) {
  const { error } = await supabase
    .from(tableName)
    .delete()
    .not("created_at", "is", null);

  return isMissingTableError(error) ? null : error;
}

export const getSettings = async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from("business_settings")
      .select("*")
      .eq("id", SETTINGS_ID)
      .maybeSingle();

    if (error && isMissingTableError(error)) {
      return res.status(200).json({
        success: true,
        data: DEFAULT_SETTINGS,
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
      data: data ?? DEFAULT_SETTINGS,
    });
  } catch (err) {
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const businessName = String(req.body.business_name ?? DEFAULT_SETTINGS.business_name).trim();
    const partnerNames = Array.isArray(req.body.partner_names)
      ? req.body.partner_names.map((name) => String(name).trim()).filter(Boolean).slice(0, 3)
      : DEFAULT_SETTINGS.partner_names;
    const currency = String(req.body.currency ?? DEFAULT_SETTINGS.currency).trim() || DEFAULT_SETTINGS.currency;

    const payload = {
      id: SETTINGS_ID,
      business_name: businessName || DEFAULT_SETTINGS.business_name,
      partner_names: partnerNames.length === 3 ? partnerNames : DEFAULT_SETTINGS.partner_names,
      currency,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("business_settings")
      .upsert(payload, { onConflict: "id" })
      .select()
      .single();

    if (error && isMissingTableError(error)) {
      return res.status(503).json({
        success: false,
        error: "The business settings table is not ready yet. Apply the database migration first.",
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

export const deleteAllData = async (_req, res) => {
  try {
    const [
      withdrawalsError,
      loansError,
      salesError,
      expensesError,
      investmentsError,
      lotsError,
      productsError,
    ] = await Promise.all([
      clearTable("withdrawals"),
      clearTable("internal_loans"),
      clearTable("sales"),
      clearTable("expenses"),
      clearTable("investments"),
      clearTable("lots"),
      clearTable("products"),
    ]);

    if (
      withdrawalsError ||
      loansError ||
      salesError ||
      expensesError ||
      investmentsError ||
      lotsError ||
      productsError
    ) {
      return res.status(400).json({
        success: false,
        error:
          withdrawalsError?.message ||
          loansError?.message ||
          salesError?.message ||
          expensesError?.message ||
          investmentsError?.message ||
          lotsError?.message ||
          productsError?.message,
      });
    }

    res.status(200).json({
      success: true,
      data: [],
    });
  } catch (err) {
    res.status(getErrorStatus(err)).json({
      success: false,
      error: err.message,
    });
  }
};
