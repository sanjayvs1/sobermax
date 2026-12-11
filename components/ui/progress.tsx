import * as ProgressPrimitive from '@rn-primitives/progress';

import { cn } from '@/lib/utils';

/** `value` is 0–100. */
function Progress({
  className,
  value,
  indicatorClassName,
  ...props
}: ProgressPrimitive.RootProps &
  React.RefAttributes<ProgressPrimitive.RootRef> & {
    indicatorClassName?: string;
  }) {
  const pct = Math.min(100, Math.max(0, value ?? 0));
  return (
    <ProgressPrimitive.Root
      className={cn('bg-primary/20 relative h-2 w-full overflow-hidden rounded-full', className)}
      value={pct}
      {...props}>
      <ProgressPrimitive.Indicator
        className={cn('bg-primary h-full rounded-full transition-all', indicatorClassName)}
        style={{ width: `${pct}%` }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
