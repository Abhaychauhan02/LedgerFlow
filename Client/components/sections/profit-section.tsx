'use client';

import { motion } from 'framer-motion';
import { Minus, Equal, TrendingUp } from 'lucide-react';
import { AnimatedNumber } from '@/components/shared/animated-number';
import type { DashboardSummary } from '@/lib/api';

type Props = {
  summary: DashboardSummary;
};

export function ProfitSection({ summary }: Props) {
  const profitTint = summary.profit >= 0 ? 'text-success' : 'text-destructive';
  const profitGradient = summary.profit >= 0
    ? 'bg-[linear-gradient(135deg,rgba(20,83,45,0.98),rgba(22,101,52,0.92))]'
    : 'bg-[linear-gradient(135deg,rgba(127,29,29,0.98),rgba(153,27,27,0.92))]';
  const rows = [
    { label: 'Revenue', value: summary.revenue, tint: 'text-warning', sign: null },
    {
      label: 'Investment',
      value: summary.investment,
      tint: 'text-info',
      sign: Minus,
    },
    {
      label: 'Expenses',
      value: summary.expenses,
      tint: 'text-destructive',
      sign: Minus,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="overflow-hidden rounded-[2rem] border border-white/8 bg-card/95 p-5 shadow-premium"
    >
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-warning/10 text-warning">
          <TrendingUp className="h-4 w-4" />
        </div>
        <h3 className="font-display text-base font-bold text-foreground">
          Profit Calculation
        </h3>
      </div>

      <div className="space-y-2.5">
        {rows.map((r, i) => (
          <motion.div
            key={r.label}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: 0.1 + i * 0.1 }}
            className="flex items-center justify-between rounded-2xl border border-white/6 bg-secondary/45 px-4 py-3"
          >
            <div className="flex items-center gap-2.5">
              {r.sign && (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <r.sign className="h-3.5 w-3.5" />
                </span>
              )}
              <span className="text-sm font-medium text-foreground/80">
                {r.label}
              </span>
            </div>
            <AnimatedNumber
              value={r.value}
              prefix="₹"
              compact
              className={`font-display text-base font-bold ${r.tint}`}
            />
          </motion.div>
        ))}
      </div>

      {/* Equals + result */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, delay: 0.45 }}
        className={`relative mt-4 overflow-hidden rounded-2xl p-4 shadow-glow ${profitGradient}`}
      >
        <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/15 blur-2xl" />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-foreground/20 text-primary-foreground">
              <Equal className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-primary-foreground/90">
              Net Profit
            </span>
          </div>
          <AnimatedNumber
            value={summary.profit}
            prefix="₹"
            compact
            duration={1.6}
            className={`font-display text-2xl font-extrabold ${profitTint === 'text-success' ? 'text-white' : 'text-white'}`}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
