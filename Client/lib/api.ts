import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
});

export type DashboardLot = {
  id: string;
  lot_name: string;
  total_investment: number | string;
  purchased_kg: number | string;
  sold_kg: number | string;
  remaining_kg: number | string;
  selling_price?: number | string | null;
  status: string;
  created_at?: string;
};

export type DashboardSale = {
  id: string;
  seller: string;
  quantity: number | string;
  rate?: number | string | null;
  amount: number | string;
  notes?: string | null;
  lot_id: string;
  sale_date?: string | null;
  created_at?: string;
};

export type DashboardExpense = {
  id: string;
  expense_name: string;
  amount: number | string;
  notes?: string | null;
  lot_id: string;
  expense_date?: string | null;
  created_at?: string;
};

export type DashboardSummary = {
  investment: number;
  revenue: number;
  expenses: number;
  profit: number;
  partnerShare: number;
};

export type DashboardResponse = {
  success: boolean;
  currentLot: DashboardLot;
  sales: DashboardSale[];
  expenses: DashboardExpense[];
  summary: DashboardSummary;
};

export type SalesResponse = {
  success: boolean;
  data: DashboardSale[];
};

export type ExpensesResponse = {
  success: boolean;
  data: DashboardExpense[];
};

export type CurrentLotResponse = {
  success: boolean;
  data: DashboardLot;
};

export type CreateSalePayload = {
  seller: string;
  quantity: number;
  rate: number;
  notes?: string;
  lot_id: string;
};

export type CreateExpensePayload = {
  expense_name: string;
  amount: number;
  notes?: string;
  lot_id: string;
};

export type MutationResponse<T> = {
  success: boolean;
  data: T[];
  error?: string;
};

export const getDashboard = async () => {
  const { data } = await api.get<DashboardResponse>("/dashboard");
  return data;
};

export const getSales = async () => {
  const { data } = await api.get<SalesResponse>("/sales");
  return data;
};

export const getExpenses = async () => {
  const { data } = await api.get<ExpensesResponse>("/expenses");
  return data;
};

export const getCurrentLot = async () => {
  const { data } = await api.get<CurrentLotResponse>(`${API_BASE_URL}/api/lots/current`);
  return data;
};

export const createSale = async (payload: CreateSalePayload) => {
  const { data } = await api.post<MutationResponse<DashboardSale>>('/sales', payload);
  return data;
};

export const createExpense = async (payload: CreateExpensePayload) => {
  const { data } = await api.post<MutationResponse<DashboardExpense>>('/expenses', payload);
  return data;
};

export const deleteSale = async (id: string) => {
  const { data } = await api.delete<MutationResponse<DashboardSale>>(`/sales/${id}`);
  return data;
};

export const deleteExpense = async (id: string) => {
  const { data } = await api.delete<MutationResponse<DashboardExpense>>(`/expenses/${id}`);
  return data;
};

export function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error || error.message || 'Network Error';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong';
}

export default api;
