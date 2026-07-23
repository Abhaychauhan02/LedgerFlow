import axios from 'axios';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  'https://ledgerflow-r1id.onrender.com/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export type DashboardLot = {
  id: string;
  product_id?: string | number | null;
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
  purchasedStock?: number;
  soldStock?: number;
  remainingStock?: number;
};

export type BusinessSettings = {
  id?: string;
  business_name: string;
  partner_names: string[];
  currency: string;
};

export type ProductRecord = {
  id: string | number;
  name: string;
  description?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type ProductSummary = {
  revenue: number;
  sales: number;
  expenses: number;
  investments: number;
  profit: number;
  stock: number;
  remainingInventory: number;
  totalLots: number;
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

export type ProductDashboardResponse = {
  success: boolean;
  product: ProductRecord;
  summary: ProductSummary;
  lots: LotRecord[];
  sales: DashboardSale[];
  expenses: DashboardExpense[];
  investments: DashboardInvestment[];
};

export type PartnerWallet = {
  partner: string;
  investment: number;
  investmentReturned: number;
  remainingInvestment: number;
  profitShare: number;
  withdrawals: number;
  walletBalance: number;
};

export type WithdrawalRecord = {
  id: string;
  partner: string;
  amount: number | string;
  notes?: string | null;
  withdrawal_date?: string | null;
  wallet_balance_after?: number | string;
  created_at?: string;
};

export type InternalLoanRecord = {
  id: string;
  lender: string;
  borrower: string;
  amount: number | string;
  status: string;
  outstanding_balance: number | string;
  loan_date?: string | null;
  settlement_date?: string | null;
  notes?: string | null;
  created_at?: string;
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
  product_id?: string | number | null;
};

export type CreateProductPayload = {
  name: string;
  description?: string;
};

export type CreateWithdrawalPayload = {
  partner: string;
  amount: number;
  notes?: string;
};

export type CreateLoanPayload = {
  lender: string;
  borrower: string;
  amount: number;
  notes?: string;
};

export type UpdateSalePayload = Partial<CreateSalePayload>;
export type UpdateExpensePayload = Partial<CreateExpensePayload>;
export type UpdateInvestmentPayload = Partial<CreateInvestmentPayload>;
export type UpdateLotPayload = Partial<CreateLotPayload> & {
  status?: string;
};

export type UpdateSettingsPayload = {
  business_name: string;
  partner_names: string[];
  currency: string;
};

export const getDashboard = async () => {
  const { data } = await api.get<DashboardResponse>('/dashboard');
  return data;
};

export const getLots = async () => {
  const { data } = await api.get<CollectionResponse<LotRecord>>('/lots');
  return data;
};

export const getProducts = async () => {
  const { data } = await api.get<CollectionResponse<ProductRecord>>('/products');
  return data;
};

export const createProduct = async (payload: CreateProductPayload) => {
  const { data } = await api.post<MutationResponse<ProductRecord>>('/products', payload);
  return data;
};

export const deleteProduct = async (id: string | number) => {
  const { data } = await api.delete<MutationResponse<ProductRecord>>(`/products/${id}`);
  return data;
};

export const getProductDashboard = async (id: string | number) => {
  const { data } = await api.get<ProductDashboardResponse>(`/products/${id}/dashboard`);
  return data;
};

export const getPartnerWallets = async () => {
  const { data } = await api.get<CollectionResponse<PartnerWallet>>('/accounting/wallets');
  return data;
};

export const getWithdrawals = async () => {
  const { data } = await api.get<CollectionResponse<WithdrawalRecord>>('/accounting/withdrawals');
  return data;
};

export const createWithdrawal = async (payload: CreateWithdrawalPayload) => {
  const { data } = await api.post<MutationResponse<WithdrawalRecord>>(
    '/accounting/withdrawals',
    payload
  );
  return data;
};

export const getInternalLoans = async () => {
  const { data } = await api.get<CollectionResponse<InternalLoanRecord>>('/accounting/loans');
  return data;
};

export const createInternalLoan = async (payload: CreateLoanPayload) => {
  const { data } = await api.post<MutationResponse<InternalLoanRecord>>(
    '/accounting/loans',
    payload
  );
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

export const updateLot = async (id: string | number, payload: UpdateLotPayload) => {
  const { data } = await api.put<MutationResponse<DashboardLot>>(`/lots/${id}`, payload);
  return data;
};

export const closeLot = async (id: string | number) => {
  const { data } = await api.patch<MutationResponse<DashboardLot>>(`/lots/${id}/close`);
  return data;
};

export const deleteLot = async (id: string | number) => {
  const { data } = await api.delete<MutationResponse<DashboardLot>>(`/lots/${id}`);
  return data;
};

export const resetCurrentLot = async () => {
  const { data } = await api.post<MutationResponse<DashboardLot>>('/lots/current/reset');
  return data;
};

export const getBusinessSettings = async () => {
  const { data } = await api.get<MutationResponse<BusinessSettings>>('/settings');
  return data;
};

export const updateBusinessSettings = async (payload: UpdateSettingsPayload) => {
  const { data } = await api.put<MutationResponse<BusinessSettings>>('/settings', payload);
  return data;
};

export const deleteAllData = async () => {
  const { data } = await api.delete<MutationResponse<never>>('/settings/data');
  return data;
};

export function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 404 && !error.response?.data?.error) {
      return 'API endpoint not found. Deploy the latest backend to Render and verify NEXT_PUBLIC_API_URL.';
    }

    return error.response?.data?.error || error.message || 'Network Error';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong';
}

export default api;
