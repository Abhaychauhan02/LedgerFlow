import axios from 'axios';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  'https://ledgerflow-r1id.onrender.com/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export type DashboardLot = {
  id: string;
  lot_name: string;
  total_investment: number | string;
  purchased_kg: number | string;
  sold_kg: number | string;
  remaining_kg: number | string;
  selling_price?: number | string | null;
  revenue?: number | string;
  total_expenses?: number | string;
  profit?: number | string;
  partnerShare?: number | string;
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

export type DashboardInvestment = {
  id: string;
  partner: string;
  amount: number | string;
  lot_id: string;
  investment_date?: string | null;
  created_at?: string;
};

export type DashboardSummary = {
  investment: number;
  revenue: number;
  expenses: number;
  profit: number;
  partnerShare: number;
};

export type LotRecord = DashboardLot & {
  revenue?: number | string;
  total_expenses?: number | string;
  profit?: number | string;
  partnerShare?: number | string;
};

export type DashboardResponse = {
  success: boolean;
  currentLot: DashboardLot;
  sales: DashboardSale[];
  expenses: DashboardExpense[];
  investments?: DashboardInvestment[];
  summary: DashboardSummary;
  lots?: LotRecord[];
};

export type CollectionResponse<T> = {
  success: boolean;
  data: T[];
  error?: string;
};

export type CurrentLotResponse = {
  success: boolean;
  data: DashboardLot;
};

export type MutationResponse<T> = {
  success: boolean;
  data: T[] | T;
  error?: string;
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

export type CreateInvestmentPayload = {
  partner: string;
  amount: number;
  lot_id: string;
};

export type CreateLotPayload = {
  lot_name: string;
  total_investment: number;
  purchased_kg: number;
  selling_price: number;
};

export type UpdateSalePayload = Partial<CreateSalePayload>;
export type UpdateExpensePayload = Partial<CreateExpensePayload>;
export type UpdateInvestmentPayload = Partial<CreateInvestmentPayload>;
export type UpdateLotPayload = Partial<CreateLotPayload> & {
  status?: string;
};

export const getDashboard = async () => {
  const { data } = await api.get<DashboardResponse>('/dashboard');
  return data;
};

export const getLots = async () => {
  const { data } = await api.get<CollectionResponse<LotRecord>>('/lots');
  return data;
};

export const getCurrentLot = async () => {
  const { data } = await api.get<CurrentLotResponse>('/lots/current');
  return data;
};

export const createLot = async (payload: CreateLotPayload) => {
  const { data } = await api.post<MutationResponse<DashboardLot>>('/lots', payload);
  return data;
};

export const createSale = async (payload: CreateSalePayload) => {
  const { data } = await api.post<MutationResponse<DashboardSale>>('/sales', payload);
  return data;
};

export const deleteSale = async (id: string) => {
  const { data } = await api.delete<MutationResponse<DashboardSale>>(`/sales/${id}`);
  return data;
};

export const updateSale = async (id: string, payload: UpdateSalePayload) => {
  const { data } = await api.put<MutationResponse<DashboardSale>>(`/sales/${id}`, payload);
  return data;
};

export const createExpense = async (payload: CreateExpensePayload) => {
  const { data } = await api.post<MutationResponse<DashboardExpense>>('/expenses', payload);
  return data;
};

export const deleteExpense = async (id: string) => {
  const { data } = await api.delete<MutationResponse<DashboardExpense>>(`/expenses/${id}`);
  return data;
};

export const updateExpense = async (id: string, payload: UpdateExpensePayload) => {
  const { data } = await api.put<MutationResponse<DashboardExpense>>(`/expenses/${id}`, payload);
  return data;
};

export const getInvestments = async (lotId?: string) => {
  const { data } = await api.get<CollectionResponse<DashboardInvestment>>('/investments', {
    params: lotId ? { lot_id: lotId } : undefined,
  });
  return data;
};

export const createInvestment = async (payload: CreateInvestmentPayload) => {
  const { data } = await api.post<MutationResponse<DashboardInvestment>>(
    '/investments',
    payload
  );
  return data;
};

export const deleteInvestment = async (id: string) => {
  const { data } = await api.delete<MutationResponse<DashboardInvestment>>(
    `/investments/${id}`
  );
  return data;
};

export const updateInvestment = async (id: string, payload: UpdateInvestmentPayload) => {
  const { data } = await api.put<MutationResponse<DashboardInvestment>>(
    `/investments/${id}`,
    payload
  );
  return data;
};

export const updateLot = async (id: string, payload: UpdateLotPayload) => {
  const { data } = await api.put<MutationResponse<DashboardLot>>(`/lots/${id}`, payload);
  return data;
};

export const closeLot = async (id: string) => {
  const { data } = await api.patch<MutationResponse<DashboardLot>>(`/lots/${id}/close`);
  return data;
};

export const deleteLot = async (id: string) => {
  const { data } = await api.delete<MutationResponse<DashboardLot>>(`/lots/${id}`);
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
