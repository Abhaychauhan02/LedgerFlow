'use client';

import { motion } from 'framer-motion';
import { CalendarDays, Loader2, Package, Trash2 } from 'lucide-react';
import { AnimatedNumber } from '@/components/shared/animated-number';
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

export type LotHistoryItem = {
  id: string | number;
  name: string;
  date: string;
  status: string;
  investment: number;
  purchasedStock: number;
  soldStock: number;
  remainingStock: number;
  revenue: number;
  expenses: number;
  profit: number;
};

type Props = {
  lots: LotHistoryItem[];
  pendingDeleteId?: string | number | null;
  onDelete?: (id: string | number) => Promise<void> | void;
};

export function LotHistory({ lots, pendingDeleteId, onDelete }: Props) {
  if (lots.length === 0) {
    return (
      <div className="rounded-[1.35rem] border border-border/60 bg-card/95 p-5 text-sm text-foreground/70 shadow-card">
        No lot history is available yet.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {lots.map((lot, index) => (
        <motion.div
          key={lot.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: index * 0.04 }}
          className="rounded-[1.6rem] border border-white/8 bg-card/95 p-5 shadow-premium"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Package className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-base font-bold text-foreground">{lot.name}</p>
                <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-foreground/62">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {lot.date}
                </div>
              </div>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                lot.status === 'Running'
                  ? 'bg-success/12 text-success'
                  : 'bg-secondary text-foreground/72'
              }`}
            >
              {lot.status}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <HistoryStat label="Investment" value={lot.investment} prefix="₹" tone="text-info" />
            <HistoryStat label="Revenue" value={lot.revenue} prefix="₹" tone="text-warning" />
            <HistoryStat label="Expenses" value={lot.expenses} prefix="₹" tone="text-destructive" />
            <HistoryStat
              label="Profit"
              value={lot.profit}
              prefix="₹"
              tone={lot.profit >= 0 ? 'text-success' : 'text-destructive'}
            />
            <HistoryStat label="Purchased" value={lot.purchasedStock} suffix=" kg" />
            <HistoryStat label="Sold" value={lot.soldStock} suffix=" kg" />
            <HistoryStat label="Remaining" value={lot.remainingStock} suffix=" kg" />
          </div>

          {onDelete && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  type="button"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-2.5 text-sm font-semibold text-destructive transition hover:bg-destructive/15"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Lot
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-3xl border-white/10 bg-card/95">
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete {lot.name}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This is only allowed when the lot has no sales, expenses or investments. If it contains business transactions, the backend will block deletion safely.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-xl border-white/10 bg-secondary text-foreground hover:bg-secondary/80">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    className="rounded-xl bg-destructive text-white hover:bg-destructive/90"
                    onClick={() => onDelete(lot.id)}
                  >
                    {String(pendingDeleteId ?? '') === String(lot.id) ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      'Delete'
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </motion.div>
      ))}
    </div>
  );
}

function HistoryStat({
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
    <div className="rounded-2xl border border-white/6 bg-secondary/45 px-3 py-3">
      <AnimatedNumber
        value={value}
        prefix={prefix}
        suffix={suffix}
        compact={Boolean(prefix)}
        className={`font-display text-base font-bold ${tone}`}
      />
      <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-foreground/60">
        {label}
      </p>
    </div>
  );
}
