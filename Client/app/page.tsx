'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  Boxes,
  DatabaseZap,
  Download,
  HandCoins,
  Printer,
  RefreshCw,
  Share2,
  Trash2,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { Header } from '@/components/sections/header';
import { HeroSummary } from '@/components/sections/hero-summary';
import { QuickActions } from '@/components/sections/quick-actions';
import { SummaryMetrics } from '@/components/sections/summary-metrics';
import { PartnerCards, type PartnerCardItem } from '@/components/sections/partner-cards';
import { CurrentLot, type CurrentLotView } from '@/components/sections/current-lot';
import { SalesList, type SaleItem } from '@/components/sections/sales-list';
import { ExpensesList, type ExpenseItem } from '@/components/sections/expenses-list';
import { InvestmentsList, type InvestmentItem } from '@/components/sections/investments-list';
import { ProfitSection } from '@/components/sections/profit-section';
import { ActivityTimeline, type ActivityItem } from '@/components/sections/activity-timeline';
import { LotHistory, type LotHistoryItem } from '@/components/sections/lot-history';
import { BottomNav, type View } from '@/components/sections/bottom-nav';
import { Fab } from '@/components/sections/fab';
import { AddSheet, type AddSheetPayload, type AddType } from '@/components/sections/add-sheet';
import { SectionHeader } from '@/components/shared/section-header';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import {
  closeLot,
  createInternalLoan,
  createExpense,
  createInvestment,
  createLot,
  createProduct,
  createSale,
  createWithdrawal,
  deleteAllData,
  deleteLot,
  deleteExpense,
  deleteInvestment,
  deleteProduct,
  deleteSale,
  getBusinessSettings,
  getApiErrorMessage,
  getInternalLoans,
  getInvestments,
  getLots,
  getPartnerWallets,
  getProductDashboard,
  getProducts,
  getWithdrawals,
  resetCurrentLot,
  updateBusinessSettings,
  updateExpense,
  updateInvestment,
  updateLot,
  updateSale,
  type BusinessSettings,
  type DashboardExpense,
  type DashboardInvestment,
  type DashboardLot,
  type DashboardSale,
  type DashboardSummary,
  type LotRecord,
  type InternalLoanRecord,
  type PartnerWallet,
  type ProductDashboardResponse,
  type ProductRecord,
  type WithdrawalRecord,
} from '@/lib/api';
import { useLedgerflowDashboard } from '@/hooks/use-ledgerflow-dashboard';

const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.3, ease: 'easeOut' as const },
};

const PARTNER_COLORS = [
  'from-orange-400 to-amber-500',
  'from-amber-500 to-orange-600',
  'from-sky-500 to-cyan-500',
];

const DEFAULT_SETTINGS: BusinessSettings = {
  business_name: 'LedgerFlow',
  partner_names: ['Abhay Chauhan', 'Payal Tiwari', 'Utkarsh Bhardwaj'],
  currency: 'INR',
};

const DEFAULT_PARTNERS = [
  { name: 'Abhay Chauhan', initials: 'AC', color: 'from-orange-400 to-amber-500' },
  { name: 'Payal Tiwari', initials: 'PT', color: 'from-amber-500 to-orange-600' },
  { name: 'Utkarsh Bhardwaj', initials: 'UB', color: 'from-sky-500 to-cyan-500' },
];

export default function Home() {
  const [view, setView] = useState<View>('dashboard');
  const [addType, setAddType] = useState<AddType>(null);
  const [editTarget, setEditTarget] = useState<{
    id: string;
    type: Exclude<AddType, null>;
    values: AddSheetPayload;
  } | null>(null);
  const [mutationPending, setMutationPending] = useState(false);
  const [deletePendingId, setDeletePendingId] = useState<string | null>(null);
  const [lotDeletePendingId, setLotDeletePendingId] = useState<string | number | null>(null);
  const [productDeletePendingId, setProductDeletePendingId] = useState<string | number | null>(null);
  const [lots, setLots] = useState<LotRecord[]>([]);
  const [lotsLoading, setLotsLoading] = useState(true);
  const [lotsError, setLotsError] = useState<string | null>(null);
  const [investments, setInvestments] = useState<DashboardInvestment[]>([]);
  const [investmentsLoading, setInvestmentsLoading] = useState(false);
  const [investmentsError, setInvestmentsError] = useState<string | null>(null);
  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_SETTINGS);
  const [settingsDraft, setSettingsDraft] = useState<BusinessSettings>(DEFAULT_SETTINGS);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string | number | null>(null);
  const [productDashboard, setProductDashboard] = useState<ProductDashboardResponse | null>(null);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [wallets, setWallets] = useState<PartnerWallet[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRecord[]>([]);
  const [loans, setLoans] = useState<InternalLoanRecord[]>([]);
  const [accountingLoading, setAccountingLoading] = useState(true);
  const [accountingError, setAccountingError] = useState<string | null>(null);

  const { data, loading, error, refreshing, refresh } = useLedgerflowDashboard();

  useEffect(() => {
    let cancelled = false;

    const loadSettings = async () => {
      try {
        setSettingsLoading(true);
        setSettingsError(null);

        const cached = readCachedSettings();
        if (cached && !cancelled) {
          setSettings(cached);
          setSettingsDraft(cached);
        }

        const response = await getBusinessSettings();
        const nextSettings = normalizeSettings(unwrapSingle(response.data));

        if (!cancelled) {
          setSettings(nextSettings);
          setSettingsDraft(nextSettings);
          cacheSettings(nextSettings);
        }
      } catch (err) {
        if (!cancelled) {
          const fallback = readCachedSettings() ?? DEFAULT_SETTINGS;
          setSettings(fallback);
          setSettingsDraft(fallback);
          setSettingsError(getApiErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setSettingsLoading(false);
        }
      }
    };

    loadSettings();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (data?.lots?.length) {
      setLots(data.lots);
      setLotsLoading(false);
    }
  }, [data?.lots]);

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        setProductsLoading(true);
        setProductsError(null);
        const response = await getProducts();

        if (!cancelled) {
          const nextProducts = response.data ?? [];
          setProducts(nextProducts);
          setSelectedProductId((current) => current ?? nextProducts[0]?.id ?? null);
        }
      } catch (err) {
        if (!cancelled) {
          setProductsError(getApiErrorMessage(err));
          setProducts([]);
        }
      } finally {
        if (!cancelled) {
          setProductsLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedProductId) {
      setProductDashboard(null);
      return;
    }

    let cancelled = false;

    const loadProductDashboard = async () => {
      try {
        setProductsError(null);
        const response = await getProductDashboard(selectedProductId);
        if (!cancelled) {
          setProductDashboard(response);
        }
      } catch (err) {
        if (!cancelled) {
          setProductDashboard(null);
          setProductsError(getApiErrorMessage(err));
        }
      }
    };

    loadProductDashboard();

    return () => {
      cancelled = true;
    };
  }, [selectedProductId]);

  useEffect(() => {
    if (data?.lots?.length) {
      return;
    }

    let cancelled = false;

    const loadLots = async () => {
      try {
        setLotsLoading(true);
        setLotsError(null);
        const response = await getLots();
        if (!cancelled) {
          setLots(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setLotsError(getApiErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setLotsLoading(false);
        }
      }
    };

    loadLots();

    return () => {
      cancelled = true;
    };
  }, [data?.lots]);

  useEffect(() => {
    if (data?.investments) {
      setInvestments(data.investments);
      setInvestmentsLoading(false);
      setInvestmentsError(null);
      return;
    }

    const lotId = data?.currentLot?.id;

    if (!lotId) {
      setInvestments([]);
      setInvestmentsLoading(false);
      return;
    }

    let cancelled = false;

    const loadInvestments = async () => {
      try {
        setInvestmentsLoading(true);
        setInvestmentsError(null);
        const response = await getInvestments(lotId);
        if (!cancelled) {
          setInvestments(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setInvestments([]);
          setInvestmentsError(getApiErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setInvestmentsLoading(false);
        }
      }
    };

    loadInvestments();

    return () => {
      cancelled = true;
    };
  }, [data?.currentLot?.id]);

  useEffect(() => {
    let cancelled = false;

    const loadAccounting = async () => {
      try {
        setAccountingLoading(true);
        setAccountingError(null);
        const [walletResponse, withdrawalResponse, loanResponse] = await Promise.all([
          getPartnerWallets(),
          getWithdrawals(),
          getInternalLoans(),
        ]);

        if (!cancelled) {
          setWallets(walletResponse.data ?? []);
          setWithdrawals(withdrawalResponse.data ?? []);
          setLoans(loanResponse.data ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setAccountingError(getApiErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setAccountingLoading(false);
        }
      }
    };

    loadAccounting();

    return () => {
      cancelled = true;
    };
  }, []);

  const currentLot = useMemo(
    () => (data?.currentLot && data?.summary ? mapCurrentLot(data.currentLot, data.summary) : null),
    [data?.currentLot, data?.summary]
  );
  const partnerProfiles = useMemo(
    () => buildPartnerProfiles(settings.partner_names),
    [settings.partner_names]
  );
  const partnerNames = useMemo(
    () => partnerProfiles.map((partner) => partner.name),
    [partnerProfiles]
  );

  const sales = useMemo(() => (data?.sales ?? []).map(mapSale), [data?.sales]);
  const expenses = useMemo(() => (data?.expenses ?? []).map(mapExpense), [data?.expenses]);
  const investmentItems = useMemo(() => investments.map(mapInvestment), [investments]);
  const partners = useMemo(
    () =>
      data?.summary
        ? buildPartners(data.sales ?? [], data.expenses ?? [], investments, data.summary, partnerProfiles)
        : [],
    [data?.sales, data?.expenses, investments, data?.summary, partnerProfiles]
  );
  const activities = useMemo(
    () => buildActivities(data?.sales ?? [], data?.expenses ?? [], investments),
    [data?.sales, data?.expenses, investments]
  );
  const historyLots = useMemo(() => sortLotRecords(lots).map(mapLotHistory), [lots]);

  const refreshDashboard = async () => {
    const dashboard = await refresh(true);
    if (dashboard?.lots?.length) {
      setLots(dashboard.lots);
    } else if (dashboard?.currentLot) {
      setLots((previous) => syncCurrentLot(previous, dashboard.currentLot, dashboard.summary));
    }
    return dashboard;
  };

  const refreshLotHistory = async () => {
    try {
      setLotsLoading(true);
      setLotsError(null);
      const response = await getLots();
      setLots(response.data);
    } catch (err) {
      setLotsError(getApiErrorMessage(err));
    } finally {
      setLotsLoading(false);
    }
  };

  const refreshPartnerAccounting = async () => {
    try {
      setAccountingLoading(true);
      setAccountingError(null);
      const [walletResponse, withdrawalResponse, loanResponse] = await Promise.all([
        getPartnerWallets(),
        getWithdrawals(),
        getInternalLoans(),
      ]);
      setWallets(walletResponse.data ?? []);
      setWithdrawals(withdrawalResponse.data ?? []);
      setLoans(loanResponse.data ?? []);
    } catch (err) {
      setAccountingError(getApiErrorMessage(err));
    } finally {
      setAccountingLoading(false);
    }
  };

  const openAdd = (type: AddType) => setAddType(type);
  const openEdit = (
    type: Exclude<AddType, null>,
    id: string,
    values: AddSheetPayload
  ) => {
    setEditTarget({ id, type, values });
    setAddType(type);
  };

  const handleSubmit = async (type: Exclude<AddType, null>, values: AddSheetPayload) => {
    try {
      setMutationPending(true);
      const editing = editTarget?.type === type ? editTarget : null;

      if (type === 'product') {
        const productName = values.productName?.trim();

        if (!productName) {
          toast.error('Failed to Save', {
            description: 'Product name is required.',
          });
          return;
        }

        const response = await createProduct({
          name: productName,
          description: values.productDescription?.trim(),
        });
        const createdProduct = unwrapSingle(response.data);

        if (createdProduct) {
          setProducts((previous) => [createdProduct, ...previous]);
          setSelectedProductId(createdProduct.id);
        }

        setAddType(null);
        setEditTarget(null);
        toast.success('Product Added');
        return;
      }

      if (type === 'withdrawal') {
        const amount = Number(values.amount || 0);

        if (!values.partner || !isPositiveNumber(amount)) {
          toast.error('Failed to Save', {
            description: 'Partner and withdrawal amount are required.',
          });
          return;
        }

        await createWithdrawal({
          partner: values.partner,
          amount,
          notes: values.notes?.trim(),
        });
        await refreshPartnerAccounting();
        setAddType(null);
        setEditTarget(null);
        toast.success('Withdrawal Added');
        return;
      }

      if (type === 'loan') {
        const amount = Number(values.amount || 0);

        if (!values.lender || !values.borrower || !isPositiveNumber(amount)) {
          toast.error('Failed to Save', {
            description: 'Lender, borrower and loan amount are required.',
          });
          return;
        }

        if (values.lender === values.borrower) {
          toast.error('Failed to Save', {
            description: 'Lender and borrower must be different partners.',
          });
          return;
        }

        await createInternalLoan({
          lender: values.lender,
          borrower: values.borrower,
          amount,
          notes: values.notes?.trim(),
        });
        await refreshPartnerAccounting();
        setAddType(null);
        setEditTarget(null);
        toast.success('Loan Added');
        return;
      }

      if (type === 'lot') {
        const investment = Number(values.investment || 0);
        const purchasedStock = Number(values.purchasedStock || 0);
        const sellingPrice = Number(values.sellingPrice || 0);

        if (!values.lotName || !isPositiveNumber(investment) || !isPositiveNumber(purchasedStock) || !isPositiveNumber(sellingPrice)) {
          toast.error('Failed to Save', {
            description: 'Lot name, investment, purchased stock and selling price are required.',
          });
          return;
        }

        if (editing) {
          await updateLot(editing.id, {
            lot_name: values.lotName,
            total_investment: investment,
            purchased_kg: purchasedStock,
            selling_price: sellingPrice,
            product_id: selectedProductId,
          });
        } else {
          await createLot({
            lot_name: values.lotName,
            total_investment: investment,
            purchased_kg: purchasedStock,
            selling_price: sellingPrice,
            product_id: selectedProductId,
          });
        }
        await refreshDashboard();
        await refreshLotHistory();
        setInvestments([]);
        setAddType(null);
        setEditTarget(null);
        toast.success(editing ? 'Lot Updated' : 'New lot created');
        return;
      }

      if (!data?.currentLot?.id) {
        toast.error('No running lot found');
        return;
      }

      if (type === 'sale') {
        const quantity = Number(values.quantity || 0);
        const amount = Number(values.amount || 0);
        const previousQuantity =
          editing?.type === 'sale' ? Number(editing.values.quantity || 0) : 0;
        const availableStock = (currentLot?.remainingStock ?? 0) + previousQuantity;

        if (!values.seller || !isPositiveNumber(quantity) || !isPositiveNumber(amount)) {
          toast.error('Failed to Save', {
            description: 'Seller, quantity and amount are required.',
          });
          return;
        }

        if (quantity > availableStock) {
          toast.error('Failed to Save', {
            description: 'Sale quantity cannot exceed available stock.',
          });
          return;
        }

        if (editing) {
          await updateSale(editing.id, {
            seller: values.seller,
            quantity,
            rate: amount / quantity,
            notes: values.notes?.trim(),
          });
        } else {
          await createSale({
            seller: values.seller,
            quantity,
            rate: amount / quantity,
            notes: values.notes?.trim(),
            lot_id: data.currentLot.id,
          });
        }

        await refreshDashboard();
        await refreshPartnerAccounting();
        setAddType(null);
        setEditTarget(null);
        toast.success(editing ? 'Sale Updated' : 'Sale Added');
        return;
      }

      if (type === 'expense') {
        const amount = Number(values.amount || 0);

        if (!values.expenseName || !isPositiveNumber(amount)) {
          toast.error('Failed to Save', {
            description: 'Expense name and amount are required.',
          });
          return;
        }

        if (editing) {
          await updateExpense(editing.id, {
            expense_name: values.expenseName,
            amount,
            notes: serializeExpenseNotes(values),
          });
        } else {
          await createExpense({
            expense_name: values.expenseName,
            amount,
            notes: serializeExpenseNotes(values),
            lot_id: data.currentLot.id,
          });
        }

        await refreshDashboard();
        await refreshPartnerAccounting();
        setAddType(null);
        setEditTarget(null);
        toast.success(editing ? 'Expense Updated' : 'Expense Added');
        return;
      }

      if (type === 'investment') {
        const amount = Number(values.amount || 0);

        if (!values.partner || !isPositiveNumber(amount)) {
          toast.error('Failed to Save', {
            description: 'Partner and amount are required.',
          });
          return;
        }

        if (editing) {
          await updateInvestment(editing.id, {
            partner: values.partner,
            amount,
          });
        } else {
          await createInvestment({
            partner: values.partner,
            amount,
            lot_id: data.currentLot.id,
          });
        }

        await refreshDashboard();
        await refreshPartnerAccounting();
        setAddType(null);
        setEditTarget(null);
        toast.success(editing ? 'Investment Updated' : 'Investment Added');
      }
    } catch (err) {
      toast.error('Failed to Save', {
        description: getApiErrorMessage(err),
      });
    } finally {
      setMutationPending(false);
    }
  };

  const handleLotAction = async (action: 'close' | 'delete', lotId: string | number) => {
    try {
      setMutationPending(true);
      if (action === 'delete') {
        setLotDeletePendingId(lotId);
      }
      if (action === 'close') {
        await closeLot(lotId);
      } else {
        await deleteLot(lotId);
      }
      await refreshDashboard();
      await refreshLotHistory();
      toast.success(action === 'close' ? 'Lot Closed' : 'Lot Deleted');
    } catch (err) {
      toast.error(action === 'close' ? 'Failed to Close Lot' : 'Failed to Delete Lot', {
        description: getApiErrorMessage(err),
      });
    } finally {
      setMutationPending(false);
      setLotDeletePendingId(null);
    }
  };

  const handleDeleteProduct = async (productId: string | number) => {
    try {
      setProductDeletePendingId(productId);
      await deleteProduct(productId);
      const response = await getProducts();
      const nextProducts = response.data ?? [];
      setProducts(nextProducts);
      setSelectedProductId((current) => {
        if (String(current ?? '') !== String(productId)) return current;
        return nextProducts[0]?.id ?? null;
      });
      if (String(selectedProductId ?? '') === String(productId)) {
        setProductDashboard(null);
      }
      toast.success('Product Deleted');
    } catch (err) {
      toast.error('Failed to Delete Product', {
        description: getApiErrorMessage(err),
      });
    } finally {
      setProductDeletePendingId(null);
    }
  };

  const handleResetCurrentLot = async () => {
    try {
      setMutationPending(true);
      await resetCurrentLot();
      await refreshDashboard();
      await refreshLotHistory();
      setInvestments([]);
      await refreshPartnerAccounting();
      toast.success('Current Lot Reset');
    } catch (err) {
      toast.error('Failed to Reset Lot', {
        description: getApiErrorMessage(err),
      });
    } finally {
      setMutationPending(false);
    }
  };

  const handleDeleteAllData = async () => {
    try {
      setMutationPending(true);
      await deleteAllData();
      setLots([]);
      setInvestments([]);
      setWallets([]);
      setWithdrawals([]);
      setLoans([]);
      await refresh().catch(() => null);
      await refreshLotHistory();
      await refreshPartnerAccounting();
      toast.success('All Data Deleted');
    } catch (err) {
      toast.error('Failed to Delete Data', {
        description: getApiErrorMessage(err),
      });
    } finally {
      setMutationPending(false);
    }
  };

  const handleSaveSettings = async (nextSettings: BusinessSettings) => {
    const normalized = normalizeSettings(nextSettings);

    try {
      setMutationPending(true);
      setSettings(normalized);
      setSettingsDraft(normalized);
      cacheSettings(normalized);
      await updateBusinessSettings({
        business_name: normalized.business_name,
        partner_names: normalized.partner_names,
        currency: normalized.currency,
      });
      await refreshPartnerAccounting();
      toast.success('Settings Updated');
    } catch (err) {
      toast.error('Settings saved locally', {
        description: getApiErrorMessage(err),
      });
    } finally {
      setMutationPending(false);
    }
  };

  const handleDelete = async (kind: 'sale' | 'expense' | 'investment', id: string) => {
    try {
      setDeletePendingId(id);

      if (kind === 'sale') {
        await deleteSale(id);
        await refreshDashboard();
        await refreshPartnerAccounting();
        toast.success('Deleted Successfully');
        return;
      }

      if (kind === 'expense') {
        await deleteExpense(id);
        await refreshDashboard();
        await refreshPartnerAccounting();
        toast.success('Deleted Successfully');
        return;
      }

      await deleteInvestment(id);
      setInvestments((previous) => previous.filter((investment) => investment.id !== id));
      await refreshDashboard();
      await refreshPartnerAccounting();
      toast.success('Deleted Successfully');
    } catch (err) {
      toast.error('Failed to Delete', {
        description: getApiErrorMessage(err),
      });
    } finally {
      setDeletePendingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-background pb-40">
      <Header
        businessName={settings.business_name || DEFAULT_SETTINGS.business_name}
        lotName={currentLot?.name ?? 'No running lot'}
        dateLabel={currentLot?.purchaseDate ?? 'Waiting for live backend'}
      />

      <div className="mx-auto max-w-md px-5">
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={() => refresh().catch(() => undefined)} />
        ) : !data || !currentLot || !data.summary ? (
          <EmptyState />
        ) : (
          <AnimatePresence mode="wait">
            {view === 'dashboard' && (
              <motion.div key="dashboard" {...pageTransition} className="space-y-8 pt-6">
                <HeroSummary summary={data.summary} refreshing={refreshing} />
                <QuickActions
                  onAddSale={() => openAdd('sale')}
                  onAddExpense={() => openAdd('expense')}
                  onAddInvestment={() => openAdd('investment')}
                  onAddLot={() => openAdd('lot')}
                  onAddProduct={() => openAdd('product')}
                  onAddWithdrawal={() => openAdd('withdrawal')}
                  onAddLoan={() => openAdd('loan')}
                />
                <SectionHeader title="Summary" subtitle="Live running-lot performance from the backend" />
                <SummaryMetrics
                  summary={data.summary}
                  purchasedStock={Number(data.summary.purchasedStock ?? currentLot.purchasedStock)}
                  remainingStock={Number(data.summary.remainingStock ?? currentLot.remainingStock)}
                />
                <SectionHeader title="Partners" subtitle="Investment, sales, expenses and share by partner" />
                <PartnerCards partners={partners} />
                <SectionHeader title="Current Lot" subtitle="Inventory and financial snapshot for the running lot" />
                <CurrentLot lot={currentLot} />
                <SectionHeader title="Profit Breakdown" subtitle="Revenue - investment - expenses" />
                <ProfitSection summary={data.summary} />
                <SectionHeader title="Recent Activity" subtitle="Latest sales, expenses and investments" />
                <ActivityTimeline activities={activities} />
              </motion.div>
            )}

            {view === 'products' && (
              <motion.div key="products" {...pageTransition} className="space-y-5 pt-6">
                <SectionHeader
                  title="Products"
                  subtitle={productsError ? productsError : productsLoading ? 'Loading products...' : 'Independent product dashboards'}
                />
                <ProductsPanel
                  products={products}
                  selectedProductId={selectedProductId}
                  dashboard={productDashboard}
                  loading={productsLoading}
                  deletingProductId={productDeletePendingId}
                  onSelect={setSelectedProductId}
                  onAddProduct={() => openAdd('product')}
                  onDeleteProduct={handleDeleteProduct}
                />
              </motion.div>
            )}

            {view === 'sales' && (
              <motion.div key="sales" {...pageTransition} className="space-y-5 pt-6">
                <SectionHeader title="Sales" subtitle={`${sales.length} live sales in the current lot`} />
                <SalesList
                  sales={sales}
                  onEdit={(sale) =>
                    openEdit('sale', sale.id, {
                      seller: sale.seller,
                      quantity: String(sale.quantity),
                      amount: String(sale.amount),
                      notes: sale.notes,
                    })
                  }
                  pendingDeleteId={deletePendingId}
                  onDelete={(id) => handleDelete('sale', id)}
                />
              </motion.div>
            )}

            {view === 'expenses' && (
              <motion.div key="expenses" {...pageTransition} className="space-y-5 pt-6">
                <SectionHeader title="Expenses" subtitle={`${expenses.length} live expenses in the current lot`} />
                <ExpensesList
                  expenses={expenses}
                  onEdit={(expense) =>
                    openEdit('expense', expense.id, {
                      expenseName: expense.name,
                      amount: String(expense.amount),
                      paidBy: expense.paidBy,
                      category: expense.category,
                      notes: '',
                    })
                  }
                  pendingDeleteId={deletePendingId}
                  onDelete={(id) => handleDelete('expense', id)}
                />
              </motion.div>
            )}

            {view === 'partners' && (
              <motion.div key="partners" {...pageTransition} className="space-y-5 pt-6">
                <SectionHeader title="Partners" subtitle="Partner performance for the running lot" />
                <PartnerCards partners={partners} />
                <SectionHeader
                  title="Partner Wallets"
                  subtitle={
                    accountingError
                      ? accountingError
                      : accountingLoading
                        ? 'Loading partner balances...'
                        : 'Withdrawals and internal loans from live backend'
                  }
                />
                <PartnerAccountingPanel
                  wallets={wallets}
                  withdrawals={withdrawals}
                  loans={loans}
                  loading={accountingLoading}
                  onAddWithdrawal={() => openAdd('withdrawal')}
                  onAddLoan={() => openAdd('loan')}
                />
                <SectionHeader
                  title="Investments"
                  subtitle={investmentsError ? investmentsError : investmentsLoading ? 'Loading investments...' : 'Live investment records'}
                />
                <InvestmentsList
                  investments={investmentItems}
                  onEdit={(investment) =>
                    openEdit('investment', investment.id, {
                      partner: investment.partner,
                      amount: String(investment.amount),
                    })
                  }
                  pendingDeleteId={deletePendingId}
                  onDelete={(id) => handleDelete('investment', id)}
                />
              </motion.div>
            )}

            {view === 'history' && (
              <motion.div key="history" {...pageTransition} className="space-y-5 pt-6">
                <SectionHeader
                  title="Lot History"
                  subtitle={lotsError ? lotsError : lotsLoading ? 'Loading lot history...' : 'View running and previous lots'}
                />
                <LotHistory
                  lots={historyLots}
                  pendingDeleteId={lotDeletePendingId}
                  onDelete={(id) => handleLotAction('delete', id)}
                />
              </motion.div>
            )}

            {view === 'settings' && (
              <motion.div key="settings" {...pageTransition} className="space-y-5 pt-6">
                <SectionHeader title="Settings" subtitle="Business preferences" />
                <SettingsPanel
                  currentLotId={data.currentLot?.id ?? null}
                  currentLotName={data.currentLot?.lot_name ?? 'No running lot'}
                  loading={loading || lotsLoading}
                  error={error || lotsError}
                  isBusy={mutationPending || refreshing}
                  hasTransactions={sales.length > 0 || expenses.length > 0 || investmentItems.length > 0}
                  settings={settingsDraft}
                  settingsLoading={settingsLoading}
                  settingsError={settingsError}
                  onSettingsChange={setSettingsDraft}
                  onSaveSettings={handleSaveSettings}
                  onCreateLot={() => openAdd('lot')}
                  onRenameLot={() => {
                    if (!data.currentLot?.id || !data.currentLot?.lot_name || !data.summary) return;
                    openEdit('lot', data.currentLot.id, {
                      lotName: data.currentLot.lot_name,
                      investment: String(data.currentLot.total_investment ?? 0),
                      purchasedStock: String(data.currentLot.purchased_kg ?? 0),
                      sellingPrice: String(data.currentLot.selling_price ?? ''),
                    });
                  }}
                  onCloseLot={() => {
                    if (!data.currentLot?.id) return;
                    handleLotAction('close', data.currentLot.id);
                  }}
                  onDeleteLot={() => {
                    if (!data.currentLot?.id) return;
                    handleLotAction('delete', data.currentLot.id);
                  }}
                  onResetCurrentLot={handleResetCurrentLot}
                  onDeleteAllData={handleDeleteAllData}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      <Fab
        onAddSale={() => openAdd('sale')}
        onAddExpense={() => openAdd('expense')}
        onAddInvestment={() => openAdd('investment')}
        onAddLot={() => openAdd('lot')}
        onAddProduct={() => openAdd('product')}
        onAddWithdrawal={() => openAdd('withdrawal')}
        onAddLoan={() => openAdd('loan')}
      />
      <BottomNav active={view} onChange={setView} />
      <AddSheet
        type={addType}
        pending={mutationPending}
        mode={editTarget ? 'edit' : 'create'}
        initialValues={editTarget?.values ?? null}
        partnerOptions={partnerNames}
        onClose={() => {
          setAddType(null);
          setEditTarget(null);
        }}
        onSubmit={handleSubmit}
      />
    </main>
  );
}

function LoadingState() {
  return (
    <div className="space-y-8 pt-6">
      <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-card/90 p-6 shadow-premium">
        <div className="h-5 w-36 animate-pulse rounded-full bg-white/10" />
        <div className="mt-4 h-11 w-52 animate-pulse rounded-2xl bg-white/10" />
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[0, 1, 2].map((key) => (
            <div key={key} className="h-20 animate-pulse rounded-2xl bg-white/5" />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[0, 1, 2, 3, 4, 5].map((key) => (
          <div key={key} className="h-32 animate-pulse rounded-2xl border border-border/60 bg-card/80 shadow-card" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-[2rem] border border-border/60 bg-card/80 shadow-card" />
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="pt-6">
      <div className="rounded-[2rem] border border-destructive/20 bg-card/95 p-6 shadow-premium">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/12 text-destructive">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <p className="font-display text-lg font-bold text-foreground">
              Couldn&apos;t load the live dashboard
            </p>
            <p className="mt-2 text-sm leading-6 text-foreground/72">{message}</p>
            <button
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-secondary/80"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function EmptyState() {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="pt-6">
      <div className="rounded-[2rem] border border-border/60 bg-card/95 p-6 shadow-premium">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-info/10 text-info">
          <DatabaseZap className="h-5 w-5" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-foreground">No running lot found</h2>
        <p className="mt-2 text-sm leading-6 text-foreground/72">
          The live backend is reachable, but there is no running lot yet. Create a new lot to
          start tracking inventory, revenue and expenses.
        </p>
      </div>
    </motion.div>
  );
}

function PartnerAccountingPanel({
  wallets,
  withdrawals,
  loans,
  loading,
  onAddWithdrawal,
  onAddLoan,
}: {
  wallets: PartnerWallet[];
  withdrawals: WithdrawalRecord[];
  loans: InternalLoanRecord[];
  loading: boolean;
  onAddWithdrawal: () => void;
  onAddLoan: () => void;
}) {
  if (loading) {
    return <SettingsSkeleton />;
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onAddWithdrawal}
          className="rounded-2xl border border-white/8 bg-card/95 px-4 py-3 text-left text-sm font-semibold text-foreground shadow-card"
        >
          <Wallet className="mb-2 h-4 w-4 text-success" />
          Withdraw
        </button>
        <button
          type="button"
          onClick={onAddLoan}
          className="rounded-2xl border border-white/8 bg-card/95 px-4 py-3 text-left text-sm font-semibold text-foreground shadow-card"
        >
          <HandCoins className="mb-2 h-4 w-4 text-warning" />
          Internal Loan
        </button>
      </div>

      {wallets.length === 0 ? (
        <div className="rounded-2xl border border-border/60 bg-card p-5 text-sm text-muted-foreground shadow-card">
          No partner wallet data is available yet.
        </div>
      ) : (
        <div className="space-y-3">
          {wallets.map((wallet) => (
            <div
              key={wallet.partner}
              className="rounded-[1.5rem] border border-white/8 bg-card/95 p-4 shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">{wallet.partner}</p>
                  <p className="mt-1 text-xs text-foreground/62">
                    Returned investment plus profit share, minus withdrawals.
                  </p>
                </div>
                <p className="font-display text-lg font-bold text-success">
                  ₹{Number(wallet.walletBalance ?? 0).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <MiniMetric label="Investment" value={wallet.investment} tone="text-info" />
                <MiniMetric label="Returned" value={wallet.investmentReturned} tone="text-success" />
                <MiniMetric label="Remaining" value={wallet.remainingInvestment} />
                <MiniMetric label="Withdrawn" value={wallet.withdrawals} tone="text-destructive" />
              </div>
            </div>
          ))}
        </div>
      )}

      <LedgerList
        title="Recent Withdrawals"
        empty="No withdrawals recorded yet."
        rows={withdrawals.slice(0, 5).map((withdrawal) => ({
          id: `withdrawal-${withdrawal.id}`,
          title: withdrawal.partner,
          meta: formatDisplayDate(withdrawal.withdrawal_date ?? withdrawal.created_at),
          amount: Number(withdrawal.amount ?? 0),
          tone: 'text-success',
        }))}
      />

      <LedgerList
        title="Internal Loans"
        empty="No internal loans recorded yet."
        rows={loans.slice(0, 5).map((loan) => ({
          id: `loan-${loan.id}`,
          title: `${loan.lender} → ${loan.borrower}`,
          meta: `${loan.status} · ${formatDisplayDate(loan.loan_date ?? loan.created_at)}`,
          amount: Number(loan.outstanding_balance ?? loan.amount ?? 0),
          tone: 'text-warning',
        }))}
      />
    </div>
  );
}

function MiniMetric({
  label,
  value,
  tone = 'text-foreground',
}: {
  label: string;
  value: number;
  tone?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/6 bg-secondary/45 p-3">
      <p className={`font-display text-sm font-bold ${tone}`}>
        ₹{Number(value ?? 0).toLocaleString('en-IN')}
      </p>
      <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-foreground/60">
        {label}
      </p>
    </div>
  );
}

function LedgerList({
  title,
  empty,
  rows,
}: {
  title: string;
  empty: string;
  rows: Array<{ id: string; title: string; meta: string; amount: number; tone: string }>;
}) {
  return (
    <div className="rounded-[1.5rem] border border-border/60 bg-card/95 p-4 shadow-card">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <div className="mt-3 space-y-3">
          {rows.map((row) => (
            <div key={row.id} className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-foreground">{row.title}</p>
                <p className="mt-0.5 text-xs text-foreground/60">{row.meta}</p>
              </div>
              <p className={`font-display text-sm font-bold ${row.tone}`}>
                ₹{Number(row.amount ?? 0).toLocaleString('en-IN')}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProductsPanel({
  products,
  selectedProductId,
  dashboard,
  loading,
  deletingProductId,
  onSelect,
  onAddProduct,
  onDeleteProduct,
}: {
  products: ProductRecord[];
  selectedProductId: string | number | null;
  dashboard: ProductDashboardResponse | null;
  loading: boolean;
  deletingProductId?: string | number | null;
  onSelect: (id: string | number) => void;
  onAddProduct: () => void;
  onDeleteProduct: (id: string | number) => Promise<void> | void;
}) {
  if (loading) {
    return <SettingsSkeleton />;
  }

  if (products.length === 0) {
    return (
      <div className="rounded-[1.75rem] border border-border/60 bg-card/95 p-5 shadow-card">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Boxes className="h-5 w-5" />
        </div>
        <p className="mt-4 text-sm font-semibold text-foreground">No products yet</p>
        <p className="mt-1 text-sm leading-6 text-foreground/70">
          Create your first product to separate lots, transactions and reports.
        </p>
        <button
          type="button"
          onClick={onAddProduct}
          className="mt-4 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          Add Product
        </button>
      </div>
    );
  }

  const summary = dashboard?.summary;
  const selectedProduct = dashboard?.product ?? products.find((product) => String(product.id) === String(selectedProductId));
  const canReport = Boolean(dashboard && selectedProduct);
  const hasLots = (summary?.totalLots ?? 0) > 0;
  const canDeleteProduct = Boolean(selectedProduct && selectedProduct.id !== 'default' && !hasLots);
  const handleShareReport = async () => {
    if (!dashboard || !selectedProduct) return;
    const reportText = buildProductReportText(dashboard);
    const pdfBlob = buildProductReportPdfBlob(dashboard);
    const pdfFile = new File([pdfBlob], `${safeFileName(selectedProduct.name)}-report.pdf`, {
      type: 'application/pdf',
    });
    const imageFile = new File(
      [buildProductReportImageBlob(dashboard)],
      `${safeFileName(selectedProduct.name)}-report.svg`,
      { type: 'image/svg+xml' }
    );

    try {
      if (navigator.canShare?.({ files: [pdfFile] })) {
        await navigator.share({
          title: `${selectedProduct.name} Report`,
          text: reportText,
          files: [pdfFile],
        });
      } else if (navigator.canShare?.({ files: [imageFile] })) {
        await navigator.share({
          title: `${selectedProduct.name} Report`,
          text: reportText,
          files: [imageFile],
        });
      } else if (navigator.share) {
        await navigator.share({
          title: `${selectedProduct.name} Report`,
          text: reportText,
        });
      } else {
        downloadBlob(pdfBlob, `${safeFileName(selectedProduct.name)}-report.pdf`);
      }
    } catch {
      downloadBlob(pdfBlob, `${safeFileName(selectedProduct.name)}-report.pdf`);
    }
  };
  const handleDownloadReport = () => {
    if (!dashboard || !selectedProduct) return;
    downloadBlob(
      buildProductReportPdfBlob(dashboard),
      `${safeFileName(selectedProduct.name)}-report.pdf`
    );
  };
  const handlePrintReport = () => {
    if (!dashboard || !selectedProduct) return;
    printProductReport(dashboard);
  };

  return (
    <div className="space-y-4">
      <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-1">
        {products.map((product) => {
          const selected = String(product.id) === String(selectedProductId);

          return (
            <button
              key={product.id}
              type="button"
              onClick={() => onSelect(product.id)}
              className={`shrink-0 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${
                selected
                  ? 'border-primary/30 bg-primary/12 text-primary'
                  : 'border-border/60 bg-card/95 text-foreground'
              }`}
            >
              {product.name}
            </button>
          );
        })}
      </div>

      <div className="rounded-[1.75rem] border border-white/8 bg-card/95 p-5 shadow-premium">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-display text-lg font-bold text-foreground">
              {selectedProduct?.name ?? 'Product'}
            </p>
            <p className="mt-1 text-xs text-foreground/62">
              {summary?.totalLots ?? 0} lots tracked
            </p>
          </div>
          <button
            type="button"
            onClick={onAddProduct}
            className="rounded-full bg-secondary px-3 py-2 text-xs font-semibold text-foreground"
          >
            Add Product
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleShareReport}
            disabled={!canReport}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/8 bg-secondary/60 px-4 py-2.5 text-sm font-semibold text-foreground disabled:opacity-50"
          >
            <Share2 className="h-4 w-4" />
            Share
          </button>
          <button
            type="button"
            onClick={handleDownloadReport}
            disabled={!canReport}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            PDF
          </button>
          <button
            type="button"
            onClick={handlePrintReport}
            disabled={!canReport}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/8 bg-secondary/60 px-4 py-2.5 text-sm font-semibold text-foreground disabled:opacity-50"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                type="button"
                disabled={!selectedProduct || selectedProduct.id === 'default'}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-2.5 text-sm font-semibold text-destructive disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-3xl border-white/10 bg-card/95">
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {hasLots ? 'Cannot delete product' : `Delete ${selectedProduct?.name ?? 'product'}?`}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {hasLots
                    ? 'This product already contains lots and cannot be deleted. Delete or move its lots first.'
                    : 'This will permanently delete the empty product from Supabase.'}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-xl border-white/10 bg-secondary text-foreground hover:bg-secondary/80">
                  {hasLots ? 'Close' : 'Cancel'}
                </AlertDialogCancel>
                {canDeleteProduct && selectedProduct && (
                  <AlertDialogAction
                    className="rounded-xl bg-destructive text-white hover:bg-destructive/90"
                    onClick={() => onDeleteProduct(selectedProduct.id)}
                  >
                    {String(deletingProductId ?? '') === String(selectedProduct.id)
                      ? 'Deleting...'
                      : 'Delete'}
                  </AlertDialogAction>
                )}
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <ProductMetric label="Revenue" value={summary?.revenue ?? 0} prefix="₹" tone="text-warning" />
          <ProductMetric label="Expenses" value={summary?.expenses ?? 0} prefix="₹" tone="text-destructive" />
          <ProductMetric label="Investment" value={summary?.investments ?? 0} prefix="₹" tone="text-info" />
          <ProductMetric label="Profit" value={summary?.profit ?? 0} prefix="₹" tone={(summary?.profit ?? 0) >= 0 ? 'text-success' : 'text-destructive'} />
          <ProductMetric label="Sold" value={summary?.sales ?? 0} suffix=" kg" />
          <ProductMetric label="Remaining" value={summary?.remainingInventory ?? 0} suffix=" kg" />
        </div>
      </div>

      <div className="rounded-[1.75rem] border border-border/60 bg-card/95 p-5 shadow-card">
        <p className="text-sm font-semibold text-foreground">Product Transactions</p>
        <p className="mt-2 text-xs leading-5 text-foreground/65">
          Sales: {dashboard?.sales.length ?? 0} · Expenses: {dashboard?.expenses.length ?? 0} · Investments: {dashboard?.investments.length ?? 0}
        </p>
        {dashboard && <ProductTransactionList dashboard={dashboard} />}
      </div>
    </div>
  );
}

function ProductMetric({
  label,
  value,
  prefix = '',
  suffix = '',
  tone = 'text-foreground',
}: {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  tone?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/6 bg-secondary/45 p-3">
      <p className={`font-display text-base font-bold ${tone}`}>
        {prefix}
        {Number(value ?? 0).toLocaleString('en-IN')}
        {suffix}
      </p>
      <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-foreground/60">
        {label}
      </p>
    </div>
  );
}

function buildProductReportText(dashboard: ProductDashboardResponse) {
  const lines = [
    `${dashboard.product.name} Report`,
    `Revenue: ₹${dashboard.summary.revenue.toLocaleString('en-IN')}`,
    `Expenses: ₹${dashboard.summary.expenses.toLocaleString('en-IN')}`,
    `Investment: ₹${dashboard.summary.investments.toLocaleString('en-IN')}`,
    `Profit: ₹${dashboard.summary.profit.toLocaleString('en-IN')}`,
    `Remaining Inventory: ${dashboard.summary.remainingInventory} kg`,
    `Total Lots: ${dashboard.summary.totalLots}`,
    '',
    'Lots',
    ...dashboard.lots.map((lot) => `${lot.lot_name} · ${lot.status} · ${lot.remaining_kg} kg remaining`),
    '',
    'Sales',
    ...dashboard.sales.map((sale) => `${formatDisplayDate(sale.sale_date ?? sale.created_at)} · ${sale.seller} · ${sale.quantity} kg · ₹${Number(sale.amount ?? 0).toLocaleString('en-IN')}`),
    '',
    'Expenses',
    ...dashboard.expenses.map((expense) => `${formatDisplayDate(expense.expense_date ?? expense.created_at)} · ${expense.expense_name} · ₹${Number(expense.amount ?? 0).toLocaleString('en-IN')}`),
    '',
    'Investments',
    ...dashboard.investments.map((investment) => `${formatDisplayDate(investment.investment_date ?? investment.created_at)} · ${investment.partner} · ₹${Number(investment.amount ?? 0).toLocaleString('en-IN')}`),
  ];

  return lines.join('\n');
}

function buildProductReportCsv(dashboard: ProductDashboardResponse) {
  const rows = [
    ['Section', 'Date', 'Name', 'Partner', 'Quantity KG', 'Amount', 'Status', 'Notes'],
    ['Product', '', dashboard.product.name, '', dashboard.summary.remainingInventory, dashboard.summary.profit, '', 'Profit and remaining inventory'],
    ...dashboard.lots.map((lot) => [
      'Lot',
      formatDisplayDate(lot.created_at),
      lot.lot_name,
      '',
      lot.remaining_kg,
      lot.profit ?? 0,
      lot.status,
      `Purchased ${lot.purchased_kg} kg`,
    ]),
    ...dashboard.sales.map((sale) => [
      'Sale',
      formatDisplayDate(sale.sale_date ?? sale.created_at),
      'Sale',
      sale.seller,
      sale.quantity,
      sale.amount,
      '',
      sale.notes ?? '',
    ]),
    ...dashboard.expenses.map((expense) => [
      'Expense',
      formatDisplayDate(expense.expense_date ?? expense.created_at),
      expense.expense_name,
      '',
      '',
      expense.amount,
      '',
      expense.notes ?? '',
    ]),
    ...dashboard.investments.map((investment) => [
      'Investment',
      formatDisplayDate(investment.investment_date ?? investment.created_at),
      'Investment',
      investment.partner,
      '',
      investment.amount,
      '',
      '',
    ]),
  ];

  return rows.map((row) => row.map(csvCell).join(',')).join('\n');
}

function csvCell(value: unknown) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

function ProductTransactionList({ dashboard }: { dashboard: ProductDashboardResponse }) {
  const rows = [
    ...dashboard.sales.map((sale) => ({
      id: `sale-${sale.id}`,
      label: 'Sale',
      title: sale.seller,
      amount: Number(sale.amount ?? 0),
      meta: `${Number(sale.quantity ?? 0)} kg · ${formatDisplayDate(sale.sale_date ?? sale.created_at)}`,
      tone: 'text-success',
    })),
    ...dashboard.expenses.map((expense) => ({
      id: `expense-${expense.id}`,
      label: 'Expense',
      title: expense.expense_name,
      amount: Number(expense.amount ?? 0),
      meta: formatDisplayDate(expense.expense_date ?? expense.created_at),
      tone: 'text-destructive',
    })),
    ...dashboard.investments.map((investment) => ({
      id: `investment-${investment.id}`,
      label: 'Investment',
      title: investment.partner,
      amount: Number(investment.amount ?? 0),
      meta: formatDisplayDate(investment.investment_date ?? investment.created_at),
      tone: 'text-info',
    })),
  ]
    .sort((left, right) => toTimestamp(right.meta) - toTimestamp(left.meta))
    .slice(0, 8);

  if (rows.length === 0) {
    return <p className="mt-3 text-xs text-muted-foreground">No product transactions yet.</p>;
  }

  return (
    <div className="mt-4 space-y-3">
      {rows.map((row) => (
        <div key={row.id} className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-foreground/55">
              {row.label}
            </p>
            <p className="mt-0.5 text-sm font-medium text-foreground">{row.title}</p>
            <p className="mt-0.5 text-xs text-foreground/60">{row.meta}</p>
          </div>
          <p className={`font-display text-sm font-bold ${row.tone}`}>
            ₹{row.amount.toLocaleString('en-IN')}
          </p>
        </div>
      ))}
    </div>
  );
}

function safeFileName(value: string) {
  return String(value || 'ledgerflow-report')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'ledgerflow-report';
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function buildProductReportImageBlob(dashboard: ProductDashboardResponse) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
      <rect width="1200" height="900" fill="#11100f"/>
      <rect x="72" y="72" width="1056" height="756" rx="36" fill="#191715" stroke="#f59e0b" stroke-opacity="0.35"/>
      <text x="112" y="150" fill="#fff7ed" font-family="Arial" font-size="44" font-weight="700">${escapeXml(dashboard.product.name)} Report</text>
      <text x="112" y="205" fill="#fed7aa" font-family="Arial" font-size="22">Generated ${escapeXml(formatDisplayDate(new Date().toISOString()))}</text>
      ${[
        ['Revenue', dashboard.summary.revenue],
        ['Expenses', dashboard.summary.expenses],
        ['Investment', dashboard.summary.investments],
        ['Profit', dashboard.summary.profit],
        ['Stock', dashboard.summary.stock],
        ['Remaining', dashboard.summary.remainingInventory],
      ]
        .map((item, index) => {
          const x = 112 + (index % 2) * 500;
          const y = 300 + Math.floor(index / 2) * 150;
          const suffix = index >= 4 ? ' kg' : '';
          const prefix = index < 4 ? '₹' : '';
          return `
            <text x="${x}" y="${y}" fill="#9ca3af" font-family="Arial" font-size="20">${item[0]}</text>
            <text x="${x}" y="${y + 48}" fill="#fff7ed" font-family="Arial" font-size="40" font-weight="700">${prefix}${Number(item[1]).toLocaleString('en-IN')}${suffix}</text>
          `;
        })
        .join('')}
    </svg>
  `;

  return new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
}

function buildProductReportPdfBlob(dashboard: ProductDashboardResponse) {
  const text = buildProductReportText(dashboard);
  const lines = text.split('\n').flatMap((line) => wrapPdfLine(line, 82));
  const streamLines = [
    'BT',
    '/F1 11 Tf',
    '50 790 Td',
    '14 TL',
    ...lines.slice(0, 52).map((line, index) =>
      `${index === 0 ? '' : 'T* '}${pdfText(line)} Tj`
    ),
    'ET',
  ];
  const stream = streamLines.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj',
    `5 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object) => {
    offsets.push(pdf.length);
    pdf += `${object}\n`;
  });
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

function printProductReport(dashboard: ProductDashboardResponse) {
  const printWindow = window.open('', '_blank', 'noopener,noreferrer,width=900,height=1200');
  if (!printWindow) {
    downloadBlob(buildProductReportPdfBlob(dashboard), `${safeFileName(dashboard.product.name)}-report.pdf`);
    return;
  }

  printWindow.document.write(buildProductReportHtml(dashboard));
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

function buildProductReportHtml(dashboard: ProductDashboardResponse) {
  const rows = [
    ...dashboard.sales.map((sale) => ['Sale', formatDisplayDate(sale.sale_date ?? sale.created_at), sale.seller, `${sale.quantity} kg`, sale.amount]),
    ...dashboard.expenses.map((expense) => ['Expense', formatDisplayDate(expense.expense_date ?? expense.created_at), expense.expense_name, '', expense.amount]),
    ...dashboard.investments.map((investment) => ['Investment', formatDisplayDate(investment.investment_date ?? investment.created_at), investment.partner, '', investment.amount]),
  ];

  return `<!doctype html>
    <html>
      <head>
        <title>${escapeHtml(dashboard.product.name)} Report</title>
        <style>
          @page { size: A4; margin: 18mm; }
          body { font-family: Arial, sans-serif; color: #171412; }
          h1 { margin: 0 0 6px; }
          .muted { color: #6b625c; }
          .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 24px 0; }
          .card { border: 1px solid #eadfd6; border-radius: 14px; padding: 14px; }
          .label { color: #8a8178; font-size: 11px; text-transform: uppercase; letter-spacing: .08em; }
          .value { margin-top: 6px; font-size: 22px; font-weight: 700; }
          table { width: 100%; border-collapse: collapse; margin-top: 18px; }
          th, td { border-bottom: 1px solid #eadfd6; padding: 10px 8px; text-align: left; font-size: 12px; }
          th { color: #6b625c; text-transform: uppercase; letter-spacing: .06em; }
        </style>
      </head>
      <body>
        <h1>${escapeHtml(dashboard.product.name)} Report</h1>
        <p class="muted">Generated ${escapeHtml(formatDisplayDate(new Date().toISOString()))}</p>
        <div class="grid">
          ${[
            ['Revenue', dashboard.summary.revenue, '₹'],
            ['Expenses', dashboard.summary.expenses, '₹'],
            ['Investment', dashboard.summary.investments, '₹'],
            ['Profit', dashboard.summary.profit, '₹'],
            ['Stock', dashboard.summary.stock, ''],
            ['Remaining', dashboard.summary.remainingInventory, ''],
          ]
            .map(([label, value, prefix]) => `<div class="card"><div class="label">${label}</div><div class="value">${prefix}${Number(value).toLocaleString('en-IN')}${prefix ? '' : ' kg'}</div></div>`)
            .join('')}
        </div>
        <h2>Transaction History</h2>
        <table>
          <thead><tr><th>Type</th><th>Date</th><th>Name</th><th>Qty</th><th>Amount</th></tr></thead>
          <tbody>
            ${rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(String(cell ?? ''))}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </body>
    </html>`;
}

function wrapPdfLine(line: string, length: number) {
  if (!line) return [''];
  const chunks: string[] = [];
  for (let index = 0; index < line.length; index += length) {
    chunks.push(line.slice(index, index + length));
  }
  return chunks;
}

function pdfText(value: string) {
  return `(${String(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')})`;
}

function escapeHtml(value: string) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function escapeXml(value: string) {
  return escapeHtml(value);
}

function SettingsPanel({
  currentLotId,
  currentLotName,
  loading,
  error,
  isBusy,
  hasTransactions,
  settings,
  settingsLoading,
  settingsError,
  onSettingsChange,
  onSaveSettings,
  onCreateLot,
  onRenameLot,
  onCloseLot,
  onDeleteLot,
  onResetCurrentLot,
  onDeleteAllData,
}: {
  currentLotId: string | null;
  currentLotName: string;
  loading: boolean;
  error: string | null;
  isBusy: boolean;
  hasTransactions: boolean;
  settings: BusinessSettings;
  settingsLoading: boolean;
  settingsError: string | null;
  onSettingsChange: (settings: BusinessSettings) => void;
  onSaveSettings: (settings: BusinessSettings) => Promise<void> | void;
  onCreateLot: () => Promise<void> | void;
  onRenameLot: () => Promise<void> | void;
  onCloseLot: () => Promise<void> | void;
  onDeleteLot: () => Promise<void> | void;
  onResetCurrentLot: () => Promise<void> | void;
  onDeleteAllData: () => Promise<void> | void;
}) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [closeOpen, setCloseOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);

  if (loading || settingsLoading) {
    return <SettingsSkeleton />;
  }

  if (error) {
    return <SettingsError message={error} />;
  }

  const safeLotLabel = currentLotId ? `${currentLotId.slice(0, 6)}...` : 'current lot';
  const partners = normalizeSettings(settings).partner_names;
  const updatePartner = (index: number, value: string) => {
    const nextPartners = [...partners];
    nextPartners[index] = value;
    onSettingsChange({
      ...settings,
      partner_names: nextPartners,
    });
  };

  return (
    <div className="space-y-5">
      {settingsError && (
        <div className="rounded-2xl border border-warning/20 bg-warning/10 p-4 text-xs leading-5 text-foreground/75">
          {settingsError}
        </div>
      )}

      <div className="space-y-3 rounded-[1.75rem] border border-border/60 bg-card/95 p-4 shadow-card">
        <p className="text-sm font-semibold text-foreground">Business Profile</p>
        <Input
          value={settings.business_name ?? ''}
          onChange={(event) =>
            onSettingsChange({ ...settings, business_name: event.target.value })
          }
          placeholder="Business name"
          disabled={isBusy}
        />
        {partners.map((partner, index) => (
          <Input
            key={index}
            value={partner}
            onChange={(event) => updatePartner(index, event.target.value)}
            placeholder={`Partner ${index + 1}`}
            disabled={isBusy}
          />
        ))}
        <Input
          value={settings.currency ?? 'INR'}
          onChange={(event) =>
            onSettingsChange({ ...settings, currency: event.target.value })
          }
          placeholder="Currency"
          disabled={isBusy}
        />
        <button
          type="button"
          className="w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
          onClick={() => onSaveSettings(settings)}
          disabled={isBusy}
        >
          Save Profile
        </button>
      </div>

      <div className="space-y-3">
        <SettingsRow
          label="Rename Current Lot"
          desc={`Update ${currentLotName}`}
          onClick={onRenameLot}
          disabled={!currentLotId || isBusy}
        />
        <SettingsRow
          label="Create New Lot"
          desc="Close current running lot and start another"
          onClick={onCreateLot}
          disabled={isBusy}
        />
        <SettingsRow
          label="Close Current Lot"
          desc={`Close running lot ${safeLotLabel}`}
          onClick={() => setCloseOpen(true)}
          disabled={!currentLotId || isBusy}
          destructive
        />
        <SettingsRow
          label="Delete Current Lot"
          desc={
            hasTransactions
              ? 'This lot already contains business transactions and cannot be deleted.'
              : 'Delete the running lot and promote the most recent closed lot.'
          }
          onClick={() => setDeleteOpen(true)}
          disabled={!currentLotId || isBusy}
          destructive
        />
      </div>

      <div className="space-y-3">
        <SettingsRow
          label="Reset Current Lot"
          desc="Remove transactions from the running lot and keep inventory setup."
          onClick={() => setResetOpen(true)}
          disabled={!currentLotId || isBusy}
          destructive
        />
        <SettingsRow
          label="Delete All Data"
          desc="Delete every lot, sale, expense and investment."
          onClick={() => setDeleteAllOpen(true)}
          disabled={isBusy}
          destructive
        />
      </div>

      <ConfirmDialog
        open={closeOpen}
        onOpenChange={setCloseOpen}
        title="Close current lot?"
        description={`This will mark ${currentLotName} as Closed. You can create a new lot afterwards.`}
        actionLabel="Close Lot"
        onConfirm={onCloseLot}
        disabled={isBusy}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="rounded-3xl border-white/10 bg-card/95">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {hasTransactions ? 'Cannot delete lot' : 'Delete current lot?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {hasTransactions
                ? 'This lot already contains business transactions and cannot be deleted.'
                : `This will delete ${currentLotName} and automatically promote the most recent closed lot to Running.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl border-white/10 bg-secondary text-foreground hover:bg-secondary/80">
              {hasTransactions ? 'Close' : 'Cancel'}
            </AlertDialogCancel>
            {!hasTransactions && (
              <AlertDialogAction
                className="rounded-xl bg-destructive text-white hover:bg-destructive/90"
                onClick={onDeleteLot}
                disabled={isBusy}
              >
                Delete
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset current lot?"
        description="This removes sales, expenses and investments for the running lot and resets sold stock to zero."
        actionLabel="Reset Lot"
        onConfirm={onResetCurrentLot}
        disabled={isBusy}
      />

      <ConfirmDialog
        open={deleteAllOpen}
        onOpenChange={setDeleteAllOpen}
        title="Delete all business data?"
        description="This removes all lots, sales, expenses and investments. This action cannot be undone."
        actionLabel="Delete All Data"
        onConfirm={onDeleteAllData}
        disabled={isBusy}
      />
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="space-y-3">
      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="h-20 animate-pulse rounded-2xl border border-border/60 bg-card/90" />
      ))}
    </div>
  );
}

function SettingsError({ message }: { message: string }) {
  return (
    <div className="rounded-[1.75rem] border border-destructive/20 bg-card/95 p-5 shadow-card">
      <p className="text-sm font-semibold text-foreground">Settings unavailable</p>
      <p className="mt-1 text-sm leading-6 text-foreground/70">{message}</p>
    </div>
  );
}

function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  actionLabel,
  onConfirm,
  disabled,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  actionLabel: string;
  onConfirm: () => Promise<void> | void;
  disabled?: boolean;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-3xl border-white/10 bg-card/95">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-xl border-white/10 bg-secondary text-foreground hover:bg-secondary/80">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            className="rounded-xl bg-destructive text-white hover:bg-destructive/90"
            onClick={onConfirm}
            disabled={disabled}
          >
            {actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function SettingsRow({
  label,
  desc,
  onClick,
  disabled,
  destructive = false,
}: {
  label: string;
  desc: string;
  onClick: () => void;
  disabled?: boolean;
  destructive?: boolean;
}) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left shadow-card transition ${
        destructive
          ? 'border-destructive/20 bg-card/95'
          : 'border-border/60 bg-card/95'
      } ${disabled ? 'cursor-not-allowed opacity-60' : 'hover:border-primary/25 hover:bg-secondary/45'}`}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
    >
      <div>
        <p className={`text-sm font-semibold ${destructive ? 'text-destructive' : 'text-foreground'}`}>
          {label}
        </p>
        <p className="mt-0.5 text-xs text-foreground/65">{desc}</p>
      </div>
      <span className="text-muted-foreground">›</span>
    </motion.button>
  );
}

function mapCurrentLot(lot: DashboardLot, summary: DashboardSummary): CurrentLotView {
  return {
    name: lot.lot_name,
    purchaseDate: formatDisplayDate(lot.created_at),
    investment: Number(lot.total_investment ?? 0),
    purchasedStock: Number(lot.purchased_kg ?? 0),
    soldStock: Number(lot.sold_kg ?? 0),
    remainingStock: Number(lot.remaining_kg ?? 0),
    revenue: Number(lot.revenue ?? 0),
    expenses: Number(lot.total_expenses ?? 0),
    profit: Number(lot.profit ?? 0),
    status: lot.status === 'Running' ? 'active' : lot.status === 'Closing' ? 'closing' : 'closed',
  };
}

function mapSale(sale: DashboardSale): SaleItem {
  return {
    id: sale.id,
    seller: sale.seller,
    sellerInitials: getInitials(sale.seller),
    date: formatDisplayDate(sale.sale_date ?? sale.created_at),
    quantity: Number(sale.quantity ?? 0),
    amount: Number(sale.amount ?? 0),
    notes: sale.notes?.trim() || 'No notes provided',
  };
}

function mapExpense(expense: DashboardExpense): ExpenseItem {
  const details = parseExpenseNotes(expense.notes);
  return {
    id: expense.id,
    name: expense.expense_name,
    amount: Number(expense.amount ?? 0),
    paidBy: details.paidBy,
    paidByInitials: getInitials(details.paidBy),
    date: formatDisplayDate(expense.expense_date ?? expense.created_at),
    category: details.category,
    categoryIcon: 'Package',
  };
}

function mapInvestment(investment: DashboardInvestment): InvestmentItem {
  return {
    id: investment.id,
    partner: investment.partner,
    amount: Number(investment.amount ?? 0),
    date: formatDisplayDate(investment.investment_date ?? investment.created_at),
  };
}

function mapLotHistory(lot: LotRecord): LotHistoryItem {
  return {
    id: lot.id,
    name: lot.lot_name,
    date: formatDisplayDate(lot.created_at),
    status: lot.status,
    investment: Number(lot.total_investment ?? 0),
    purchasedStock: Number(lot.purchased_kg ?? 0),
    soldStock: Number(lot.sold_kg ?? 0),
    remainingStock: Number(lot.remaining_kg ?? 0),
    revenue: Number(lot.revenue ?? 0),
    expenses: Number(lot.total_expenses ?? 0),
    profit: Number(lot.profit ?? 0),
  };
}

function sortLotRecords(lots: LotRecord[]) {
  return [...lots].sort((left, right) => {
    if (left.status === 'Running' && right.status !== 'Running') return -1;
    if (right.status === 'Running' && left.status !== 'Running') return 1;
    return toTimestamp(right.created_at) - toTimestamp(left.created_at);
  });
}

function normalizeSettings(settings?: Partial<BusinessSettings> | BusinessSettings | null): BusinessSettings {
  const rawPartnerNames = settings?.partner_names;
  const partnerNames = Array.isArray(rawPartnerNames)
    ? [...rawPartnerNames]
    : DEFAULT_SETTINGS.partner_names;
  const normalizedPartners = [...partnerNames, ...DEFAULT_SETTINGS.partner_names]
    .map((name) => String(name ?? '').trim())
    .filter(Boolean)
    .slice(0, 3);

  return {
    id: settings?.id,
    business_name: String(settings?.business_name ?? DEFAULT_SETTINGS.business_name).trim() || DEFAULT_SETTINGS.business_name,
    partner_names: normalizedPartners.length === 3 ? normalizedPartners : DEFAULT_SETTINGS.partner_names,
    currency: String(settings?.currency ?? DEFAULT_SETTINGS.currency).trim() || DEFAULT_SETTINGS.currency,
  };
}

function unwrapSingle<T>(value: T | T[] | null | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function readCachedSettings() {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem('ledgerflow-settings');
    return raw ? normalizeSettings(JSON.parse(raw) as BusinessSettings) : null;
  } catch {
    return null;
  }
}

function cacheSettings(settings: BusinessSettings) {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem('ledgerflow-settings', JSON.stringify(normalizeSettings(settings)));
  } catch {
    // Ignore storage failures so settings never crash rendering.
  }
}

function buildPartnerProfiles(partnerNames?: string[]) {
  const names = normalizeSettings({ partner_names: partnerNames }).partner_names;

  return names.map((name, index) => ({
    name,
    initials: getInitials(name) || DEFAULT_PARTNERS[index]?.initials || `P${index + 1}`,
    color: PARTNER_COLORS[index] ?? DEFAULT_PARTNERS[index]?.color ?? PARTNER_COLORS[0],
  }));
}

function buildPartners(
  sales: DashboardSale[],
  expenses: DashboardExpense[],
  investments: DashboardInvestment[],
  summary: DashboardSummary,
  partnerProfiles: Array<{ name: string; initials: string; color: string }>
): PartnerCardItem[] {
  const partnerMap = new Map(
    partnerProfiles.map((partner) => [
      partner.name,
      {
        id: partner.initials,
        name: partner.name,
        initials: partner.initials,
        color: partner.color,
        investment: 0,
        sales: 0,
        expenses: 0,
        profitShare: Number(summary.partnerShare ?? 0),
        receivable: Number(summary.partnerShare ?? 0),
      },
    ])
  );

  sales.forEach((sale) => {
    const entry = partnerMap.get(sale.seller);
    if (!entry) return;
    entry.sales += Number(sale.amount ?? 0);
  });

  expenses.forEach((expense) => {
    const details = parseExpenseNotes(expense.notes);
    const entry = partnerMap.get(details.paidBy);
    if (!entry) return;
    entry.expenses += Number(expense.amount ?? 0);
  });

  investments.forEach((investment) => {
    const entry = partnerMap.get(investment.partner);
    if (!entry) return;
    entry.investment += Number(investment.amount ?? 0);
  });

  return Array.from(partnerMap.values()).map((entry) => ({
    ...entry,
    receivable: entry.investment + entry.sales + entry.profitShare - entry.expenses,
  }));
}

function buildActivities(
  sales: DashboardSale[],
  expenses: DashboardExpense[],
  investments: DashboardInvestment[]
): ActivityItem[] {
  return [
    ...sales.map((sale) => ({
      id: `sale-${sale.id}`,
      partner: sale.seller,
      action: 'sold',
      detail: `${Number(sale.quantity ?? 0)} KG · ₹${Number(sale.amount ?? 0).toLocaleString('en-IN')}`,
      time: formatRelativeDate(sale.sale_date ?? sale.created_at),
      type: 'sale' as const,
      sortTime: toTimestamp(sale.sale_date ?? sale.created_at),
    })),
    ...expenses.map((expense) => {
      const details = parseExpenseNotes(expense.notes);
      return {
        id: `expense-${expense.id}`,
        partner: details.paidBy,
        action: 'added expense',
        detail: `${details.category} · ₹${Number(expense.amount ?? 0).toLocaleString('en-IN')}`,
        time: formatRelativeDate(expense.expense_date ?? expense.created_at),
        type: 'expense' as const,
        sortTime: toTimestamp(expense.expense_date ?? expense.created_at),
      };
    }),
    ...investments.map((investment) => ({
      id: `investment-${investment.id}`,
      partner: investment.partner,
      action: 'invested',
      detail: `₹${Number(investment.amount ?? 0).toLocaleString('en-IN')}`,
      time: formatRelativeDate(investment.investment_date ?? investment.created_at),
      type: 'investment' as const,
      sortTime: toTimestamp(investment.investment_date ?? investment.created_at),
    })),
  ]
    .sort((a, b) => b.sortTime - a.sortTime)
    .slice(0, 10)
    .map(({ sortTime: _sortTime, ...activity }) => activity);
}

function syncCurrentLot(
  previousLots: LotRecord[],
  currentLot: DashboardLot,
  summary: DashboardSummary
) {
  const nextCurrent = {
    ...currentLot,
    revenue: summary.revenue,
    total_expenses: summary.expenses,
    profit: summary.profit,
    partnerShare: summary.partnerShare,
  };

  const exists = previousLots.some((lot) => lot.id === currentLot.id);
  if (!exists) {
    return [nextCurrent, ...previousLots];
  }

  return previousLots.map((lot) => (lot.id === currentLot.id ? { ...lot, ...nextCurrent } : lot));
}

function serializeExpenseNotes(values: AddSheetPayload) {
  return JSON.stringify({
    note: values.notes?.trim() || '',
    paidBy: values.paidBy || 'Unknown',
    category: values.category || 'Expense',
  });
}

function parseExpenseNotes(raw?: string | null) {
  if (!raw) {
    return { note: '', paidBy: 'Unknown', category: 'Expense' };
  }

  try {
    const parsed = JSON.parse(raw) as { note?: string; paidBy?: string; category?: string };
    return {
      note: parsed.note || '',
      paidBy: parsed.paidBy || 'Unknown',
      category: parsed.category || 'Expense',
    };
  } catch {
    return { note: raw, paidBy: 'Unknown', category: 'Expense' };
  }
}

function formatDisplayDate(value?: string | null) {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatRelativeDate(value?: string | null) {
  const timestamp = toTimestamp(value);
  if (!timestamp) return 'Recently';
  const diffHours = Math.floor((Date.now() - timestamp) / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  if (diffHours < 1) return 'Just now';
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays} days ago`;
}

function toTimestamp(value?: string | null) {
  if (!value) return 0;
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function getInitials(name: string) {
  if (!name || typeof name !== 'string') {
    return '';
  }

  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function isPositiveNumber(value: number) {
  return Number.isFinite(value) && value > 0;
}
