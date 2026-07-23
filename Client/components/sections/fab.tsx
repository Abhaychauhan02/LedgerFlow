'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Boxes, HandCoins, PackagePlus, Plus, ShoppingBag, Receipt, Wallet, X } from 'lucide-react';

type Props = {
  onAddSale: () => void;
  onAddExpense: () => void;
  onAddInvestment: () => void;
  onAddLot: () => void;
  onAddProduct: () => void;
  onAddWithdrawal: () => void;
  onAddLoan: () => void;
};

export function Fab({
  onAddSale,
  onAddExpense,
  onAddInvestment,
  onAddLot,
  onAddProduct,
  onAddWithdrawal,
  onAddLoan,
}: Props) {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setHidden(true);

      if (scrollTimer.current) {
        clearTimeout(scrollTimer.current);
      }

      scrollTimer.current = setTimeout(() => setHidden(false), 220);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimer.current) {
        clearTimeout(scrollTimer.current);
      }
    };
  }, []);

  const options = [
    {
      label: 'Add Sale',
      icon: ShoppingBag,
      tint: 'text-success',
      bg: 'bg-success/10',
      onClick: onAddSale,
    },
    {
      label: 'Add Expense',
      icon: Receipt,
      tint: 'text-destructive',
      bg: 'bg-destructive/10',
      onClick: onAddExpense,
    },
    {
      label: 'Add Investment',
      icon: Wallet,
      tint: 'text-info',
      bg: 'bg-info/10',
      onClick: onAddInvestment,
    },
    {
      label: 'Withdraw',
      icon: Wallet,
      tint: 'text-success',
      bg: 'bg-success/10',
      onClick: onAddWithdrawal,
    },
    {
      label: 'Internal Loan',
      icon: HandCoins,
      tint: 'text-warning',
      bg: 'bg-warning/10',
      onClick: onAddLoan,
    },
    {
      label: 'New Lot',
      icon: PackagePlus,
      tint: 'text-primary',
      bg: 'bg-primary/10',
      onClick: onAddLot,
    },
    {
      label: 'Add Product',
      icon: Boxes,
      tint: 'text-primary',
      bg: 'bg-primary/10',
      onClick: onAddProduct,
    },
  ];

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Bottom sheet */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-md rounded-t-[2rem] border-t border-border/60 bg-card p-5 pb-8 shadow-premium"
          >
            <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-border" />
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-foreground">
                Quick Add
              </h3>
              <button
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2.5">
              {options.map((o, i) => (
                <motion.button
                  key={o.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.06 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    o.onClick();
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-3 rounded-2xl bg-secondary/40 px-4 py-3.5 text-left transition-colors hover:bg-secondary"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${o.bg} ${o.tint}`}
                  >
                    <o.icon className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    {o.label}
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        animate={{
          opacity: hidden && !open ? 0 : 1,
          rotate: open ? 45 : 0,
          y: hidden && !open ? 18 : 0,
          pointerEvents: hidden && !open ? 'none' : 'auto',
        }}
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-24 left-1/2 z-50 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full gradient-choco text-primary-foreground shadow-glow"
        aria-label="Quick add"
      >
        <Plus className="h-6 w-6" />
      </motion.button>
    </>
  );
}
