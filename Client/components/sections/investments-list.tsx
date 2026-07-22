'use client';

import { motion } from 'framer-motion';
import { Calendar, ArrowDownLeft } from 'lucide-react';
import { AnimatedNumber } from '@/components/shared/animated-number';

export type InvestmentItem = {
  id: string;
  partner: string;
  amount: number;
  date: string;
};

type Props = {
  investments: InvestmentItem[];
};

export function InvestmentsList({ investments }: Props) {
  if (investments.length === 0) {
    return (
      <div className="rounded-2xl border border-border/60 bg-card p-5 text-sm text-muted-foreground shadow-card">
        No investment entries are available from the current API.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {investments.map((inv, i) => (
        <motion.div
          key={inv.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: i * 0.05 }}
          className="flex items-center justify-between rounded-2xl border border-border/60 bg-card p-4 shadow-card"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-info/10 text-info">
              <ArrowDownLeft className="h-[18px] w-[18px]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {inv.partner}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {inv.date}
              </div>
            </div>
          </div>
          <AnimatedNumber
            value={inv.amount}
            prefix="₹"
            compact
            className="font-display text-base font-bold text-success"
          />
        </motion.div>
      ))}
    </div>
  );
}
