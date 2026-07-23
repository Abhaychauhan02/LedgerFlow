'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, DatabaseZap, RefreshCw } from 'lucide-react';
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
  closeLot,
  createExpense,
  createInvestment,
  createLot,
  createSale,
  deleteLot,
  deleteExpense,
  deleteInvestment,
  deleteSale,
  getApiErrorMessage,
  getInvestments,
  getLots,
  updateExpense,
  updateInvestment,
  updateLot,
  updateSale,
  type DashboardExpense,
  type DashboardInvestment,
  type DashboardLot,
  type DashboardSale,
  type DashboardSummary,
  type LotRecord,
} from '@/lib/api';
import { useLedgerflowDashboard } from '@/hooks/use-ledgerflow-dashboard';

const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.3, ease: 'easeOut' as const },
};

const PARTNERS = [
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
  const [lots, setLots] = useState<LotRecord[]>([]);
  const [lotsLoading, setLotsLoading] = useState(true);
  const [lotsError, setLotsError] = useState<string | null>(null);
  const [investments, setInvestments] = useState<DashboardInvestment[]>([]);
  const [investmentsLoading, setInvestmentsLoading] = useState(false);
  const [investmentsError, setInvestmentsError] = useState<string | null>(null);

  const { data, loading, error, refreshing, refresh } = useLedgerflowDashboard();

  useEffect(() => {
    if (data?.lots?.length) {
      setLots(data.lots);
      setLotsLoading(false);
    }
  }, [data?.lots]);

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

  const currentLot = useMemo(
    () => (data?.currentLot && data?.summary ? mapCurrentLot(data.currentLot, data.summary) : null),
    [data?.currentLot, data?.summary]
  );

  const sales = useMemo(() => (data?.sales ?? []).map(mapSale), [data?.sales]);
  const expenses = useMemo(() => (data?.expenses ?? []).map(mapExpense), [data?.expenses]);
  const investmentItems = useMemo(() => investments.map(mapInvestment), [investments]);
  const partners = useMemo(
    () =>
      data?.summary
        ? buildPartners(data.sales ?? [], data.expenses ?? [], investments, data.summary)
        : [],
    [data?.sales, data?.expenses, investments, data?.summary]
  );
  const activities = useMemo(
    () => buildActivities(data?.sales ?? [], data?.expenses ?? [], investments),
    [data?.sales, data?.expenses, investments]
  );
  const historyLots = useMemo(() => lots.map(mapLotHistory), [lots]);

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

      if (type === 'lot') {
        if (editing) {
          await updateLot(editing.id, {
            lot_name: values.lotName || 'New Lot',
            total_investment: Number(values.investment || 0),
            purchased_kg: Number(values.purchasedStock || 0),
            selling_price: Number(values.sellingPrice || 0),
          });
        } else {
          await createLot({
            lot_name: values.lotName || 'New Lot',
            total_investment: Number(values.investment || 0),
            purchased_kg: Number(values.purchasedStock || 0),
            selling_price: Number(values.sellingPrice || 0),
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

        if (!values.seller || quantity <= 0 || amount <= 0) {
          toast.error('Failed to Save', {
            description: 'Seller, quantity and amount are required.',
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
        setAddType(null);
        setEditTarget(null);
        toast.success(editing ? 'Sale Updated' : 'Sale Added');
        return;
      }

      if (type === 'expense') {
        const amount = Number(values.amount || 0);

        if (!values.expenseName || amount <= 0) {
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
        setAddType(null);
        setEditTarget(null);
        toast.success(editing ? 'Expense Updated' : 'Expense Added');
        return;
      }

      if (type === 'investment') {
        const amount = Number(values.amount || 0);

        if (!values.partner || amount <= 0) {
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

  const handleLotAction = async (action: 'close' | 'delete', lotId: string) => {
    try {
      setMutationPending(true);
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
    }
  };

  const handleDelete = async (kind: 'sale' | 'expense' | 'investment', id: string) => {
    try {
      setDeletePendingId(id);

      if (kind === 'sale') {
        await deleteSale(id);
        await refreshDashboard();
        toast.success('Deleted Successfully');
        return;
      }

      if (kind === 'expense') {
        await deleteExpense(id);
        await refreshDashboard();
        toast.success('Deleted Successfully');
        return;
      }

      await deleteInvestment(id);
      setInvestments((previous) => previous.filter((investment) => investment.id !== id));
      await refreshDashboard();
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
        businessName="LedgerFlow"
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
                />
                <SectionHeader title="Summary" subtitle="Live running-lot performance from the backend" />
                <SummaryMetrics
                  summary={data.summary}
                  purchasedStock={currentLot.purchasedStock}
                  remainingStock={currentLot.remainingStock}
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
                <LotHistory lots={historyLots} />
              </motion.div>
            )}

            {view === 'settings' && (
              <motion.div key="settings" {...pageTransition} className="space-y-5 pt-6">
                <SectionHeader title="Settings" subtitle="Business preferences" />
                <SettingsPanel
                  currentLotId={data.currentLot.id}
                  onCreateLot={() => openAdd('lot')}
                  onRenameLot={() =>
                    openEdit('lot', data.currentLot.id, {
                      lotName: data.currentLot.lot_name,
                      investment: String(data.summary.investment),
                      purchasedStock: String(data.currentLot.purchased_kg),
                      sellingPrice: String(data.currentLot.selling_price ?? ''),
                    })
                  }
                  onCloseLot={() => handleLotAction('close', data.currentLot.id)}
                  onDeleteLot={() => handleLotAction('delete', data.currentLot.id)}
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
      />
      <BottomNav active={view} onChange={setView} />
      <AddSheet
        type={addType}
        pending={mutationPending}
        mode={editTarget ? 'edit' : 'create'}
        initialValues={editTarget?.values ?? null}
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

function SettingsPanel({
  currentLotId,
  onCreateLot,
  onRenameLot,
  onCloseLot,
  onDeleteLot,
}: {
  currentLotId: string;
  onCreateLot: () => void;
  onRenameLot: () => void;
  onCloseLot: () => void;
  onDeleteLot: () => void;
}) {
  return (
    <div className="space-y-3">
      {[
        { label: 'Rename Lot', desc: 'Update the current lot details', onClick: onRenameLot },
        { label: 'Create New Lot', desc: 'Close current running lot and start another', onClick: onCreateLot },
        { label: 'Close Current Lot', desc: `Close running lot ${currentLotId.slice(0, 6)}...`, onClick: onCloseLot },
        { label: 'Delete Current Lot', desc: 'Only allowed when no sales or expenses exist', onClick: onDeleteLot },
      ].map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: i * 0.05 }}
          className="flex items-center justify-between rounded-2xl border border-border/60 bg-card/95 p-4 shadow-card"
          onClick={s.onClick}
        >
          <div>
            <p className="text-sm font-semibold text-foreground">{s.label}</p>
            <p className="mt-0.5 text-xs text-foreground/65">{s.desc}</p>
          </div>
          <span className="text-muted-foreground">›</span>
        </motion.div>
      ))}
    </div>
  );
}

function mapCurrentLot(lot: DashboardLot, summary: DashboardSummary): CurrentLotView {
  return {
    name: lot.lot_name,
    purchaseDate: formatDisplayDate(lot.created_at),
    investment: Number(summary.investment ?? lot.total_investment ?? 0),
    purchasedStock: Number(lot.purchased_kg ?? 0),
    soldStock: Number(lot.sold_kg ?? 0),
    remainingStock: Number(lot.remaining_kg ?? 0),
    revenue: Number(summary.revenue ?? lot.revenue ?? 0),
    expenses: Number(summary.expenses ?? lot.total_expenses ?? 0),
    profit: Number(summary.profit ?? lot.profit ?? 0),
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

function buildPartners(
  sales: DashboardSale[],
  expenses: DashboardExpense[],
  investments: DashboardInvestment[],
  summary: DashboardSummary
): PartnerCardItem[] {
  const partnerMap = new Map(
    PARTNERS.map((partner) => [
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
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
