/**
 * App-level building blocks composed from the shadcn components in components/ui.
 */
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Text } from '@/components/ui/text';
import { PRIORITY_CLASSES } from '@/lib/theme';
import { PRIORITY_LABELS } from '@/lib/types';
import { cn } from '@/lib/utils';

export function Screen({ children, className }: { children: ReactNode; className?: string }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="bg-background flex-1"
      contentContainerClassName={cn('w-full max-w-2xl self-center gap-4 p-4', className)}
      contentContainerStyle={{ paddingBottom: insets.bottom + 96 }}
      keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Empty({ icon, title, description, action }: { icon: LucideIcon; title: string; description: string; action?: ReactNode }) {
  return (
    <View className="items-center gap-3 px-6 py-16">
      <View className="bg-muted mb-1 size-14 items-center justify-center rounded-full">
        <Icon as={icon} size={24} className="text-muted-foreground" />
      </View>
      <Text variant="large">{title}</Text>
      <Text variant="muted" className="text-center">{description}</Text>
      {action ? <View className="mt-2">{action}</View> : null}
    </View>
  );
}

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <Text className={cn('text-muted-foreground px-1 text-xs font-medium uppercase tracking-wider', className)}>{children}</Text>;
}

/** Label + Input + error message. */
export function Field({ label, error, nativeID, ...props }: React.ComponentProps<typeof Input> & { label?: string; error?: string | null }) {
  return (
    <View className="gap-2">
      {label ? <Label nativeID={nativeID}>{label}</Label> : null}
      <Input aria-labelledby={nativeID} aria-invalid={!!error} className={cn(error && 'border-destructive')} {...props} />
      {error ? <Text className="text-destructive text-sm">{error}</Text> : null}
    </View>
  );
}

/** A tappable list row for use inside a Card. */
export function ListItem({ icon, title, description, right, onPress, className }: {
  icon?: LucideIcon; title: string; description?: string; right?: ReactNode; onPress?: () => void; className?: string;
}) {
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      className={cn('flex-row items-center gap-3 px-6 py-3', onPress && 'active:bg-accent web:hover:bg-accent/50', className)}>
      {icon ? (
        <View className="border-border size-9 items-center justify-center rounded-md border">
          <Icon as={icon} size={16} />
        </View>
      ) : null}
      <View className="flex-1 gap-1">
        <Text className="text-sm font-medium leading-none">{title}</Text>
        {description ? <Text variant="muted" className="text-xs">{description}</Text> : null}
      </View>
      {right ?? (onPress ? <Icon as={ChevronRight} size={16} className="text-muted-foreground" /> : null)}
    </Pressable>
  );
}

export function PriorityBadge({ priority, suffix = '', onPress }: { priority: number; suffix?: string; onPress?: () => void }) {
  const c = PRIORITY_CLASSES[priority] ?? PRIORITY_CLASSES[1];
  const badge = (
    <Badge variant="outline" className={c.badge}>
      <View className={cn('size-1.5 rounded-full', c.dot)} />
      <Text className={cn('text-xs font-medium', c.text)}>{PRIORITY_LABELS[priority]}{suffix}</Text>
    </Badge>
  );
  return onPress ? <Pressable onPress={onPress} hitSlop={8}>{badge}</Pressable> : badge;
}

/** Floating action button: a shadcn Button pinned to the bottom right. */
export function Fab({ icon, label, onPress }: { icon: LucideIcon; label: string; onPress: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View className="absolute right-5" style={{ bottom: insets.bottom + 20 }} pointerEvents="box-none">
      <Button size="lg" className="rounded-full shadow-lg shadow-black/20" onPress={onPress}>
        <Icon as={icon} size={18} />
        <Text>{label}</Text>
      </Button>
    </View>
  );
}

/** A Dialog with a RadioGroup, for picking one option. */
export function ChoiceDialog<T extends string | number>({ open, onOpenChange, title, options, value, onChange }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const pick = (raw: string | undefined) => {
    const opt = options.find((o) => String(o.value) === raw);
    if (opt) {
      onChange(opt.value);
      onOpenChange(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <RadioGroup value={String(value)} onValueChange={pick} className="gap-4">
          {options.map((o) => (
            <Pressable key={String(o.value)} onPress={() => pick(String(o.value))} className="flex-row items-center gap-3">
              <RadioGroupItem value={String(o.value)} aria-labelledby={`opt-${o.value}`} />
              <Label nativeID={`opt-${o.value}`} onPress={() => pick(String(o.value))}>{o.label}</Label>
            </Pressable>
          ))}
        </RadioGroup>
      </DialogContent>
    </Dialog>
  );
}
