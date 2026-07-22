'use client';

import { motion } from 'framer-motion';
import { Loader2, TrendingDown, TrendingUp } from 'lucide-react';
import { AnimatedNumber } from '@/components/shared/animated-number';
import type { DashboardSummary } from '@/lib/api';

type Props = {
  summary: DashboardSummary;
  refreshing?: boolean;
};

export function HeroSummary({ summary, refreshing = false }: Props) {
  const isProfit = summary.profit >= 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[linear-gradient(145deg,rgba(41,24,17,0.98),rgba(25,16,13,0.94))] p-6 shadow-premium"
    >
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,rgba(251,146,60,0.22),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.18),transparent_30%)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-white/10" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-foreground/70">
              Net Profit · This Lot
            </p>
            <div className="mt-1.5 flex items-end gap-2">
              <AnimatedNumber
                value={summary.profit}
                prefix="₹"
                compact
                className={`font-display text-4xl font-extrabold tracking-tight ${
                  isProfit ? 'text-success' : 'text-destructive'
                }`}
              />
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 backdrop-blur-sm">
            {refreshing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-foreground" />
            ) : isProfit ? (
              <TrendingUp className="h-3.5 w-3.5 text-success" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5 text-destructive" />
            )}
            <span className="text-xs font-semibold text-foreground">
              {refreshing ? 'Syncing' : isProfit ? 'Profitable' : 'At Risk'}
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <HeroStat label="Investment" value={summary.investment} prefix="₹" tone="text-info" />
          <HeroStat label="Revenue" value={summary.revenue} prefix="₹" tone="text-warning" />
          <HeroStat label="Expenses" value={summary.expenses} prefix="₹" tone="text-destructive" />
        </div>
      </div>
    </motion.section>
  );
}

function HeroStat({
  label,
  value,
  prefix,
  tone,
}: {
  label: string;
  value: number;
  prefix: string;
  tone: string;
}) {
  return (
    <div className="rounded-2xl border border-white/8 bg-black/15 px-3 py-3 backdrop-blur-md">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/58">
        {label}
      </p>
      <AnimatedNumber
        value={value}
        prefix={prefix}
        compact
        duration={1.4}
        className={`mt-1.5 block font-display text-base font-bold ${tone}`}
      />
    </div>
  );
}
