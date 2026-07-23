'use client';

import { motion } from 'framer-motion';
import { ShoppingBag, Receipt, Wallet } from 'lucide-react';

const typeConfig = {
  sale: {
    icon: ShoppingBag,
    tint: 'text-success',
    bg: 'bg-success/10',
    dot: 'bg-success',
  },
  expense: {
    icon: Receipt,
    tint: 'text-destructive',
    bg: 'bg-destructive/10',
    dot: 'bg-destructive',
  },
  investment: {
    icon: Wallet,
    tint: 'text-info',
    bg: 'bg-info/10',
    dot: 'bg-info',
  },
} as const;

export type ActivityItem = {
  id: string;
  partner: string;
  action: string;
  detail: string;
  time: string;
  type: 'sale' | 'expense' | 'investment';
};

type Props = {
  activities: ActivityItem[];
};

export function ActivityTimeline({ activities }: Props) {
  if (activities.length === 0) {
    return (
      <div className="rounded-2xl border border-border/60 bg-card p-5 text-sm text-muted-foreground shadow-card">
        No recent activity available yet.
      </div>
    );
  }

  return (
    <div className="relative">
      {/* vertical line */}
      <div className="absolute left-[19px] top-2 bottom-2 w-px bg-border/60" />

      <div className="space-y-4">
        {activities.map((a, i) => {
          const cfg = typeConfig[a.type] ?? typeConfig.sale;
          return (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: i * 0.06 }}
              className="relative flex items-start gap-3"
            >
              <div
                className={`relative z-10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${cfg.bg} ${cfg.tint} ring-4 ring-background`}
              >
                <cfg.icon className="h-[18px] w-[18px]" />
              </div>
              <div className="flex-1 pt-1">
                <p className="text-sm text-foreground">
                  <span className="font-semibold">{a.partner}</span>{' '}
                  <span className="text-muted-foreground">{a.action}</span>
                </p>
                <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                  {a.detail}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground/70">
                  {a.time}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
