'use client';

import { motion } from 'framer-motion';
import { Boxes, HandCoins, PackagePlus, Plus, Receipt, Wallet } from 'lucide-react';

type Props = {
  onAddSale: () => void;
  onAddExpense: () => void;
  onAddInvestment: () => void;
  onAddLot: () => void;
  onAddProduct: () => void;
  onAddWithdrawal: () => void;
  onAddLoan: () => void;
};

export function QuickActions({
  onAddSale,
  onAddExpense,
  onAddInvestment,
  onAddLot,
  onAddProduct,
  onAddWithdrawal,
  onAddLoan,
}: Props) {
  const actions = [
    {
      label: 'Add Sale',
      icon: Plus,
      onClick: onAddSale,
      className: 'gradient-choco text-primary-foreground shadow-glow',
    },
    {
      label: 'Add Expense',
      icon: Receipt,
      onClick: onAddExpense,
      className: 'border border-white/8 bg-card/95 text-foreground shadow-card',
    },
    {
      label: 'Add Investment',
      icon: Wallet,
      onClick: onAddInvestment,
      className: 'border border-white/8 bg-card/95 text-foreground shadow-card',
    },
    {
      label: 'Withdraw',
      icon: Wallet,
      onClick: onAddWithdrawal,
      className: 'border border-white/8 bg-card/95 text-foreground shadow-card',
    },
    {
      label: 'Loan',
      icon: HandCoins,
      onClick: onAddLoan,
      className: 'border border-white/8 bg-card/95 text-foreground shadow-card',
    },
    {
      label: 'New Lot',
      icon: PackagePlus,
      onClick: onAddLot,
      className: 'border border-white/8 bg-card/95 text-foreground shadow-card',
    },
    {
      label: 'Add Product',
      icon: Boxes,
      onClick: onAddProduct,
      className: 'border border-white/8 bg-card/95 text-foreground shadow-card',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {actions.map((a, i) => (
        <motion.button
          key={a.label}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, delay: 0.15 + i * 0.05 }}
          whileTap={{ scale: 0.96 }}
          onClick={a.onClick}
          className={`flex items-center gap-2.5 rounded-[1.35rem] px-4 py-4 text-sm font-semibold transition-all ${a.className}`}
        >
          <a.icon className="h-[18px] w-[18px]" />
          {a.label}
        </motion.button>
      ))}
    </div>
  );
}
