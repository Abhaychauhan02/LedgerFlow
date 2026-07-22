'use client';

import { motion } from 'framer-motion';
import { AnimatedNumber } from '@/components/shared/animated-number';

export type PartnerCardItem = {
  id: string;
  name: string;
  initials: string;
  color: string;
  investment: number;
  sales: number;
  expenses: number;
  profitShare: number;
  receivable: number;
};

type Props = {
  partners: PartnerCardItem[];
};

export function PartnerCards({ partners }: Props) {
  if (partners.length === 0) {
    return (
      <div className="rounded-2xl border border-border/60 bg-card p-5 text-sm text-muted-foreground shadow-card">
        No partner activity found for the current lot yet.
      </div>
    );
  }

  return (
    <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-1">
      {partners.map((p, i) => {
        const progress = Math.min(
          p.sales > 0 ? ((p.sales - p.expenses) / p.sales) * 100 : 0,
          100
        );
        return (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 + i * 0.08 }}
            className="relative w-[78%] flex-shrink-0 snap-center overflow-hidden rounded-[2rem] border border-white/8 bg-card/95 p-5 shadow-premium"
          >
            <div
              className={`absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${p.color} opacity-20 blur-2xl`}
            />

            <div className="relative flex items-center gap-3">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${p.color} text-sm font-bold text-white shadow-lg`}
              >
                {p.initials}
              </div>
              <div className="flex-1">
                <p className="font-display text-base font-bold text-foreground">
                  {p.name}
                </p>
                <p className="text-xs font-medium text-foreground/62">
                  Live sales contributor
                </p>
              </div>
            </div>

            {/* Progress */}
            <div className="relative mt-4">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-muted-foreground">
                  Revenue contribution
                </span>
                <span className="font-semibold text-foreground">
                  {progress.toFixed(0)}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.9, delay: 0.3 + i * 0.08, ease: 'easeOut' }}
                  className={`h-full rounded-full bg-gradient-to-r ${p.color}`}
                />
              </div>
            </div>

            <div className="relative mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
              <Stat label="Investment" value={p.investment} prefix="₹" />
              <Stat label="Sales Done" value={p.sales} prefix="₹" />
              <Stat label="Expenses" value={p.expenses} prefix="₹" />
              <Stat label="Profit Share" value={p.profitShare} prefix="₹" />
            </div>

            <div className="relative mt-4 flex items-center justify-between rounded-2xl border border-white/6 bg-secondary/50 px-4 py-3">
              <span className="text-xs font-medium text-foreground/62">
                Total Receivable
              </span>
              <AnimatedNumber
                value={p.receivable}
                prefix="₹"
                compact
                className="font-display text-lg font-bold text-success"
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function Stat({
  label,
  value,
  prefix,
}: {
  label: string;
  value: number;
  prefix: string;
}) {
  return (
    <div>
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <AnimatedNumber
        value={value}
        prefix={prefix}
        compact
        className="mt-0.5 block font-display text-sm font-semibold text-foreground"
      />
    </div>
  );
}
