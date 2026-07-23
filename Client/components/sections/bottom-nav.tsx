'use client';

import { motion } from 'framer-motion';
import { Archive, Boxes, LayoutDashboard, Receipt, Settings, ShoppingBag, Users } from 'lucide-react';

export type View = 'dashboard' | 'products' | 'sales' | 'expenses' | 'partners' | 'history' | 'settings';

const items: { id: View; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Boxes },
  { id: 'sales', label: 'Sales', icon: ShoppingBag },
  { id: 'expenses', label: 'Expenses', icon: Receipt },
  { id: 'partners', label: 'Partners', icon: Users },
  { id: 'history', label: 'History', icon: Archive },
  { id: 'settings', label: 'Settings', icon: Settings },
];

type Props = {
  active: View;
  onChange: (v: View) => void;
};

export function BottomNav({ active, onChange }: Props) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-center pb-[env(safe-area-inset-bottom,0px)]">
      <div className="glass-strong mx-3 mb-3 flex w-full max-w-md items-center justify-around rounded-3xl border border-border/60 px-2 py-2 shadow-premium">
        {items.map((item) => {
          const isActive = active === item.id;
          return (
            <motion.button
              key={item.id}
              whileTap={{ scale: 0.9 }}
              onClick={() => onChange(item.id)}
              className="relative flex flex-1 flex-col items-center gap-1 py-1.5"
            >
              {isActive && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 -z-10 rounded-2xl gradient-choco-soft"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <item.icon
                className={`h-5 w-5 transition-colors ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`}
              />
              <span
                className={`text-[10px] font-medium transition-colors ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
