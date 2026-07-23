'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownLeft, Calendar, Loader2, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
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
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export type InvestmentItem = {
  id: string;
  partner: string;
  amount: number;
  date: string;
};

type Props = {
  investments: InvestmentItem[];
  pendingDeleteId?: string | null;
  onEdit?: (investment: InvestmentItem) => void;
  onDelete?: (id: string) => Promise<void> | void;
};

export function InvestmentsList({ investments, pendingDeleteId, onEdit, onDelete }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (investments.length === 0) {
    return (
      <div className="rounded-2xl border border-border/60 bg-card p-5 text-sm text-muted-foreground shadow-card">
        No investment entries are available for this lot yet.
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {investments.map((inv, i) => (
          <motion.div
            key={inv.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
            className="flex items-center justify-between rounded-[1.35rem] border border-white/8 bg-card/95 p-4 shadow-card"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-info/10 text-info">
                <ArrowDownLeft className="h-[18px] w-[18px]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{inv.partner}</p>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {inv.date}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <AnimatedNumber
                value={inv.amount}
                prefix="₹"
                compact
                className="font-display text-base font-bold text-info"
              />
              {onDelete && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="rounded-full p-2 text-muted-foreground transition hover:bg-secondary/80 hover:text-foreground">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    {onEdit && (
                      <DropdownMenuItem onClick={() => onEdit(inv)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit Investment
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => setSelectedId(inv.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Investment
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      <AlertDialog open={Boolean(selectedId)} onOpenChange={(open) => !open && setSelectedId(null)}>
        <AlertDialogContent className="rounded-3xl border-white/10 bg-card/95">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete investment?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the investment record and refresh the dashboard totals.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl border-white/10 bg-secondary text-foreground hover:bg-secondary/80">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="rounded-xl bg-destructive text-white hover:bg-destructive/90"
              onClick={async () => {
                if (!selectedId || !onDelete) return;
                await onDelete(selectedId);
                setSelectedId(null);
              }}
            >
              {pendingDeleteId === selectedId ? (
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
    </>
  );
}
