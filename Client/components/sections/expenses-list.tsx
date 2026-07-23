'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Package,
  Box,
  Truck,
  Megaphone,
  Zap,
  Calendar,
  Loader2,
  MoreHorizontal,
  Pencil,
  Trash2,
} from 'lucide-react';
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

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Package,
  Box,
  Truck,
  Megaphone,
  Zap,
};

export type ExpenseItem = {
  id: string;
  name: string;
  amount: number;
  paidBy: string;
  paidByInitials: string;
  date: string;
  category: string;
  categoryIcon: string;
};

type Props = {
  expenses: ExpenseItem[];
  pendingDeleteId?: string | null;
  onEdit?: (expense: ExpenseItem) => void;
  onDelete: (id: string) => Promise<void> | void;
};

export function ExpensesList({ expenses, pendingDeleteId, onEdit, onDelete }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (expenses.length === 0) {
    return (
      <div className="rounded-[1.35rem] border border-border/60 bg-card/95 p-5 text-sm text-foreground/70 shadow-card">
        No expenses recorded for the current lot yet.
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {expenses.map((e, i) => {
          const Icon = iconMap[e.categoryIcon] ?? Package;
          return (
            <motion.div
              key={e.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.05 }}
              className="rounded-[1.35rem] border border-white/8 bg-card/95 p-4 shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                    <Icon className="h-[18px] w-[18px]" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {e.name}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-medium text-foreground/60">
                      <span className="rounded-full bg-secondary/70 px-2 py-0.5 text-foreground/78">
                        {e.category}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {e.date}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <div className="text-right">
                    <AnimatedNumber
                      value={e.amount}
                      prefix="₹"
                      compact
                      className="font-display text-base font-extrabold text-destructive"
                    />
                    <p className="mt-0.5 text-[11px] font-semibold text-foreground/70">
                      Paid by {e.paidByInitials}
                    </p>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="rounded-full p-2 text-muted-foreground transition hover:bg-secondary/80 hover:text-foreground">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      {onEdit && (
                        <DropdownMenuItem onClick={() => onEdit(e)}>
                          <Pencil className="mr-2 h-4 w-4" />
                          Edit Expense
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => setSelectedId(e.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete Expense
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <AlertDialog open={Boolean(selectedId)} onOpenChange={(open) => !open && setSelectedId(null)}>
        <AlertDialogContent className="rounded-3xl border-white/10 bg-card/95">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete expense?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the expense and refresh profit, totals and activity immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl border-white/10 bg-secondary text-foreground hover:bg-secondary/80">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="rounded-xl bg-destructive text-white hover:bg-destructive/90"
              onClick={async () => {
                if (!selectedId) return;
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
