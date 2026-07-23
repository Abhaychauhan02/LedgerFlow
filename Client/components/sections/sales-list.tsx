'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Loader2, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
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

export type SaleItem = {
  id: string;
  seller: string;
  sellerInitials: string;
  date: string;
  quantity: number;
  amount: number;
  notes: string;
};

type Props = {
  sales: SaleItem[];
  pendingDeleteId?: string | null;
  onEdit?: (sale: SaleItem) => void;
  onDelete: (id: string) => Promise<void> | void;
};

export function SalesList({ sales, pendingDeleteId, onEdit, onDelete }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (sales.length === 0) {
    return (
      <div className="rounded-[1.35rem] border border-border/60 bg-card/95 p-5 text-sm text-foreground/70 shadow-card">
        No sales recorded for the current lot yet.
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {sales.map((s, i) => (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
            className="group rounded-[1.35rem] border border-white/8 bg-card/95 p-4 shadow-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl gradient-choco-soft text-xs font-bold text-warning">
                  {s.sellerInitials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {s.seller}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-foreground/60">
                    <Calendar className="h-3 w-3" />
                    {s.date}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <div className="text-right">
                  <AnimatedNumber
                    value={s.amount}
                    prefix="₹"
                    compact
                    className="font-display text-base font-extrabold text-warning"
                  />
                  <p className="mt-0.5 text-[11px] font-semibold text-foreground/70">
                    {s.quantity} kg
                  </p>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="rounded-full p-2 text-muted-foreground transition hover:bg-secondary/80 hover:text-foreground">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    {onEdit && (
                      <DropdownMenuItem onClick={() => onEdit(s)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit Sale
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => setSelectedId(s.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Sale
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <p className="mt-3 rounded-xl border border-white/5 bg-secondary/35 px-3 py-2 text-xs leading-5 text-foreground/68">
              {s.notes}
            </p>
          </motion.div>
        ))}
      </div>

      <AlertDialog open={Boolean(selectedId)} onOpenChange={(open) => !open && setSelectedId(null)}>
        <AlertDialogContent className="rounded-3xl border-white/10 bg-card/95">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete sale?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the sale record and refresh the live dashboard totals immediately.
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
