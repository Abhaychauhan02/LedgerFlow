'use client';

import { motion } from 'framer-motion';
import { Bell, ChevronDown } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

type Props = {
  businessName: string;
  lotName: string;
  dateLabel: string;
};

export function Header({ businessName, lotName, dateLabel }: Props) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="sticky top-0 z-40 border-b border-white/8 bg-background/86 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-md items-center justify-between px-5 py-3.5">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 ring-2 ring-primary/30 ring-offset-2 ring-offset-background">
            <AvatarFallback className="gradient-choco text-sm font-bold text-primary-foreground">
              CC
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-display text-[15px] font-extrabold leading-tight text-foreground">
              {businessName}
            </p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="flex h-1.5 w-1.5 rounded-full bg-success">
                <span className="absolute h-1.5 w-1.5 animate-ping rounded-full bg-success opacity-60" />
              </span>
              <span className="text-[11px] font-semibold text-foreground/62">
                {lotName} · {dateLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.92 }}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/8 bg-secondary/60 text-foreground/85 transition-colors hover:bg-secondary"
          >
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.92 }}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/8 bg-secondary/60 text-foreground/68 transition-colors hover:bg-secondary"
          >
            <ChevronDown className="h-[18px] w-[18px]" />
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
}
