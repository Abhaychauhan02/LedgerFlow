'use client';

import { motion } from 'framer-motion';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Package,
  PackageOpen,
} from 'lucide-react';
import { AnimatedNumber } from '@/components/shared/animated-number';
import type { DashboardSummary } from '@/lib/api';

type Props = {
  summary: DashboardSummary;
  purchasedStock: number;
  remainingStock: number;
};

export function SummaryMetrics({
  summary,
  purchasedStock,
  remainingStock,
}: Props) {
  const profitTone = summary.profit >= 0 ? 'text-success' : 'text-destructive';
  const profitBg = summary.profit >= 0 ? 'bg-success/10' : 'bg-destructive/10';
  const profitRing = summary.profit >= 0 ? 'ring-success/20' : 'ring-destructive/20';

  const cards = [
    {
      label: 'Total Investment',
      value: summary.investment,
      icon: Wallet,
      tint: 'text-info',
      bg: 'bg-info/10',
      ring: 'ring-info/20',
    },
    {
      label: 'Revenue',
      value: summary.revenue,
      icon: TrendingUp,
      tint: 'text-warning',
      bg: 'bg-warning/10',
      ring: 'ring-warning/20',
    },
    {
      label: 'Expenses',
      value: summary.expenses,
      icon: TrendingDown,
      tint: 'text-destructive',
      bg: 'bg-destructive/10',
      ring: 'ring-destructive/20',
    },
    {
      label: 'Net Profit',
      value: summary.profit,
      icon: PiggyBank,
      tint: profitTone,
      bg: profitBg,
      ring: profitRing,
    },
    {
      label: 'Stock Purchased',
      value: purchasedStock,
      suffix: ' kg',
      icon: Package,
      tint: 'text-warning',
      bg: 'bg-warning/10',
      ring: 'ring-warning/20',
    },
    {
      label: 'Remaining Stock',
      value: remainingStock,
      suffix: ' kg',
      icon: PackageOpen,
      tint: 'text-choco-300',
      bg: 'bg-choco-500/10',
      ring: 'ring-choco-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {cards.map((c, i) => (
        <motion.div
          key={c.label}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 + i * 0.06 }}
          whileTap={{ scale: 0.98 }}
          className={`rounded-[1.35rem] border border-white/8 bg-card/95 p-4 shadow-card ring-1 ${c.ring}/40`}
        >
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${c.bg} ${c.tint}`}
          >
            <c.icon className="h-[18px] w-[18px]" />
          </div>
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/60">
            {c.label}
          </p>
          <AnimatedNumber
            value={c.value}
            prefix={c.suffix ? '' : '₹'}
            suffix={c.suffix ?? ''}
            compact
            className={`mt-1 block font-display text-xl font-extrabold ${
              c.label === 'Total Investment'
                ? 'text-info'
                : c.label === 'Revenue'
                  ? 'text-warning'
                  : c.label === 'Expenses'
                    ? 'text-destructive'
                    : c.label === 'Net Profit'
                      ? profitTone
                      : 'text-foreground'
            }`}
          />
        </motion.div>
      ))}
    </div>
  );
}
