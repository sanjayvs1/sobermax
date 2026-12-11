import { Flag, Plus, Trash2, Trophy } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Empty, Fab, Field, Screen } from '@/components/app';
import { useDialogs } from '@/components/dialogs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { currentStatus, milestoneProgress, sortedMilestones } from '@/lib/addiction';
import { useNow, useStore } from '@/lib/store';
import { formatDateTime } from '@/lib/time';
import type { MilestoneUnit } from '@/lib/types';
import { useTracker } from '@/lib/useTracker';
import { cn } from '@/lib/utils';

const UNITS: { label: string; value: MilestoneUnit }[] = [
  { label: 'Hours', value: 'hour' },
  { label: 'Days', value: 'day' },
  { label: 'Weeks', value: 'week' },
  { label: 'Months', value: 'month' },
  { label: 'Years', value: 'year' },
];

const PRESETS: { amount: number; unit: MilestoneUnit }[] = [
  { amount: 1, unit: 'day' }, { amount: 1, unit: 'week' }, { amount: 30, unit: 'day' },
  { amount: 3, unit: 'month' }, { amount: 6, unit: 'month' }, { amount: 1, unit: 'year' },
];

function label(amount: number, unit: MilestoneUnit) {
  return `${amount} ${unit}${amount === 1 ? '' : 's'}`;
}

export default function MilestonesScreen() {
  const now = useNow();
  const a = useTracker();
  const { settings, update } = useStore();
  const { confirm, toast } = useDialogs();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [unit, setUnit] = useState<MilestoneUnit>('day');
  const [error, setError] = useState<string | null>(null);

  if (!a) return <Screen><Empty icon={Trash2} title="Tracker not found" description="It may have been deleted." /></Screen>;

  const list = sortedMilestones(a, settings.sortMilestones, settings.hideCompletedMilestones, now);
  const ongoing = currentStatus(a, now) === 'Ongoing';

  const addMilestone = (n: number, u: MilestoneUnit) => {
    if (a.milestones.some((m) => m.amount === n && m.unit === u)) {
      toast('That milestone already exists');
      return false;
    }
    update(a.id, (x) => ({ ...x, milestones: [...x.milestones, { amount: n, unit: u }] }));
    return true;
  };

  const openDialog = () => { setAmount(''); setError(null); setOpen(true); };

  const save = () => {
    const n = parseInt(amount, 10);
    if (!n || n <= 0) return setError('Enter a number above zero.');
    if (addMilestone(n, unit)) setOpen(false);
  };

  const onDelete = async (index: number) => {
    const m = a.milestones[index];
    const ok = await confirm({ title: 'Delete milestone?', message: `${label(m.amount, m.unit)} will be removed.`, confirmLabel: 'Delete', destructive: true });
    if (ok) update(a.id, (x) => ({ ...x, milestones: x.milestones.filter((_, i) => i !== index) }));
  };

  return (
    <View className="bg-background flex-1">
      <Screen>
        {!ongoing && a.milestones.length > 0 && (
          <Text variant="muted">Progress shows while this tracker is running.</Text>
        )}
        {list.length === 0 ? (
          <Empty
            icon={Flag}
            title={a.milestones.length ? 'All milestones completed' : 'No milestones yet'}
            description={a.milestones.length ? 'Completed milestones are hidden in Settings.' : 'Set goals to work towards, like one week or 30 days.'}
            action={
              <Button onPress={openDialog}>
                <Icon as={Plus} size={16} />
                <Text>Add milestone</Text>
              </Button>
            }
          />
        ) : (
          list.map((m) => {
            const { goal, progress } = milestoneProgress(a, m, now);
            const done = progress >= 1;
            return (
              <Card key={`${m.amount}-${m.unit}`} className="gap-4 py-4">
                <CardHeader className="flex-row items-center gap-3 px-4">
                  <View className={cn('size-9 items-center justify-center rounded-md border', done ? 'bg-primary border-primary' : 'border-border')}>
                    <Icon as={done ? Trophy : Flag} size={16} className={done ? 'text-primary-foreground' : undefined} />
                  </View>
                  <View className="flex-1 gap-1">
                    <CardTitle>{label(m.amount, m.unit)}</CardTitle>
                    <CardDescription className="text-xs">
                      {done ? 'Completed' : ongoing ? `Reached ${formatDateTime(goal, settings.dateFormat)}` : 'Not running'}
                    </CardDescription>
                  </View>
                  <Text className="text-sm font-medium">{Math.floor(progress * 100)}%</Text>
                  <Button variant="ghost" size="icon" accessibilityLabel="Delete milestone" onPress={() => onDelete(m.index)}>
                    <Icon as={Trash2} size={16} className="text-muted-foreground" />
                  </Button>
                </CardHeader>
                <CardContent className="px-4">
                  <Progress value={progress * 100} />
                </CardContent>
              </Card>
            );
          })
        )}
      </Screen>
      {list.length > 0 && <Fab icon={Plus} label="Milestone" onPress={openDialog} />}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New milestone</DialogTitle>
          </DialogHeader>
          <View className="gap-2">
            <Label>Quick add</Label>
            <View className="flex-row flex-wrap gap-2">
              {PRESETS.map((p) => (
                <Button key={label(p.amount, p.unit)} size="sm" variant="secondary" onPress={() => { if (addMilestone(p.amount, p.unit)) setOpen(false); }}>
                  <Text>{label(p.amount, p.unit)}</Text>
                </Button>
              ))}
            </View>
          </View>
          <Field
            nativeID="milestone-amount"
            label="Custom"
            placeholder="Amount"
            keyboardType="number-pad"
            value={amount}
            onChangeText={(v) => { setAmount(v.replace(/[^0-9]/g, '')); setError(null); }}
            error={error}
          />
          <ToggleGroup type="single" variant="outline" size="sm" className="w-full" value={unit} onValueChange={(v) => v && setUnit(v as MilestoneUnit)}>
            {UNITS.map((u, i) => (
              <ToggleGroupItem key={u.value} value={u.value} isFirst={i === 0} isLast={i === UNITS.length - 1} className="flex-1" aria-label={u.label}>
                <Text className="text-xs">{u.label}</Text>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <DialogFooter>
            <Button onPress={save}>
              <Text>Add milestone</Text>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  );
}
