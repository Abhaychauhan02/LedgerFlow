import { cn } from '@/lib/utils';

type Props = {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
};

export function SectionHeader({ title, subtitle, action, className }: Props) {
  return (
    <div className={cn('flex items-end justify-between gap-3', className)}>
      <div>
        <h2 className="font-display text-lg font-extrabold tracking-tight text-foreground">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-xs font-medium leading-5 text-foreground/62">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}
