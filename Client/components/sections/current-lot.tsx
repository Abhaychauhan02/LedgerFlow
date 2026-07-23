'use client';

import { motion } from 'framer-motion';
import { CalendarDays, Package } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { AnimatedNumber } from '@/components/shared/animated-number';

export type CurrentLotView = {
  name: string;
  purchaseDate: string;
  investment: number;
  purchasedStock: number;
  soldStock: number;
  remainingStock: number;
  revenue: number;
  expenses: number;
  profit: number;
  status: 'active' | 'closing' | 'closed';
};

type Props = {
  lot: CurrentLotView;
};

const statusMap = {
  active: { label: 'Running', className: 'bg-success/15 text-success border-success/30' },
  closing: { label: 'Closing', className: 'bg-warning/15 text-warning border-warning/30' },
  closed: { label: 'Closed', className: 'bg-muted text-muted-foreground border-border' },
};

export function CurrentLot({ lot }: Props) {
  const soldPct = lot.purchasedStock > 0 ? (lot.soldStock / lot.purchasedStock) * 100 : 0;
  const status = statusMap[lot.status] ?? statusMap.closed;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="overflow-hidden rounded-[2rem] border border-white/8 bg-card/95 p-5 shadow-premium"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-warning/12 text-warning">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-base font-bold text-foreground">{lot.name}</p>
            <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-foreground/62">
              <CalendarDays className="h-3.5 w-3.5" />
              {lot.purchaseDate}
            </div>
          </div>
        </div>
        <Badge variant="outline" className={status.className}>
          <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
          {status.label}
        </Badge>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        <LotStat label="Investment" value={lot.investment} prefix="₹" tone="text-info" />
        <LotStat label="Revenue" value={lot.revenue} prefix="₹" tone="text-warning" />
        <LotStat label="Profit" value={lot.profit} prefix="₹" tone={lot.profit >= 0 ? 'text-success' : 'text-destructive'} />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-3">
        <LotStat label="Purchased" value={lot.purchasedStock} suffix=" kg" />
        <LotStat label="Sold" value={lot.soldStock} suffix=" kg" />
        <LotStat label="Remaining" value={lot.remainingStock} suffix=" kg" />
      </div>

      <div className="mt-3 rounded-2xl border border-white/6 bg-secondary/45 px-4 py-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-foreground/62">Tracked expenses</span>
          <AnimatedNumber
            value={lot.expenses}
            prefix="₹"
            compact
            className="font-display text-sm font-bold text-destructive"
          />
        </div>
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground/62">Sell-through progress</span>
            <span className="font-semibold text-foreground">{soldPct.toFixed(0)}%</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-secondary">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${soldPct}%` }}
              transition={{ duration: 1, delay: 0.2, ease: 'easeOut' }}
              className="relative h-full rounded-full gradient-choco"
            >
              <span className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/30 to-transparent" />
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function LotStat({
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
    <div className="rounded-2xl border border-white/6 bg-secondary/50 px-3 py-3 text-center">
      <AnimatedNumber
        value={value}
        prefix={prefix}
        suffix={suffix}
        compact={Boolean(prefix)}
        className={`font-display text-base font-extrabold ${tone}`}
      />
      <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
    </div>
  );
}
