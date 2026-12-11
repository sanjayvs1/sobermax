import { Pencil, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Empty, Field, Screen, SectionLabel } from '@/components/app';
import { useDialogs } from '@/components/dialogs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { currentStreak } from '@/lib/addiction';
import { useNow, useStore } from '@/lib/store';
import type { Saving } from '@/lib/types';
import { useTracker } from '@/lib/useTracker';

function formatMinutes(total: number) {
  const d = Math.floor(total / 1440);
  const h = Math.floor((total % 1440) / 60);
  const m = Math.round(total % 60);
  if (d > 0) return h === 0 ? `${d} d` : `${d} d ${h} h`;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

function formatAmount(n: number) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export default function SavingsScreen() {
  const now = useNow(60_000);
  const a = useTracker();
  const { update } = useStore();
  const { confirm } = useDialogs();
  const [timeOpen, setTimeOpen] = useState(false);
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');
  const [editing, setEditing] = useState<{ index: number | null } | null>(null);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [unit, setUnit] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!a) return <Screen><Empty icon={Trash2} title="Tracker not found" description="It may have been deleted." /></Screen>;

  // Totals count whole sober days in the current streak.
  const days = Math.floor(currentStreak(a, now) / 86_400_000);
  const overDays = `over ${days} day${days === 1 ? '' : 's'}`;

  const openTime = () => {
    setHours(String(Math.floor(a.timeSavingMinutes / 60)));
    setMinutes(String(a.timeSavingMinutes % 60));
    setTimeOpen(true);
  };

  const saveTime = () => {
    const h = Math.min(23, parseInt(hours, 10) || 0);
    const m = Math.min(59, parseInt(minutes, 10) || 0);
    update(a.id, (x) => ({ ...x, timeSavingMinutes: h * 60 + m }));
    setTimeOpen(false);
  };

  const openSaving = (index: number | null) => {
    const s = index === null ? null : a.savings[index];
    setName(s?.name ?? '');
    setAmount(s ? String(s.amount) : '');
    setUnit(s?.unit ?? '');
    setErrors({});
    setEditing({ index });
  };

  const saveSaving = () => {
    const n = parseFloat(amount.replace(',', '.'));
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Give it a name.';
    else if (a.savings.some((s, i) => i !== editing?.index && s.name.toLowerCase() === name.trim().toLowerCase())) next.name = 'You already have this one.';
    if (!Number.isFinite(n) || n <= 0) next.amount = 'Enter an amount above zero.';
    if (!unit.trim()) next.unit = 'Add a unit, like $ or cigarettes.';
    setErrors(next);
    if (Object.keys(next).length) return;
    const saving: Saving = { name: name.trim(), amount: n, unit: unit.trim() };
    update(a.id, (x) => ({
      ...x,
      savings: editing?.index == null ? [...x.savings, saving] : x.savings.map((s, i) => (i === editing.index ? saving : s)),
    }));
    setEditing(null);
  };

  const onDelete = async (index: number) => {
    const s = a.savings[index];
    const ok = await confirm({ title: `Delete “${s.name}”?`, confirmLabel: 'Delete', destructive: true });
    if (ok) update(a.id, (x) => ({ ...x, savings: x.savings.filter((_, i) => i !== index) }));
  };

  return (
    <View className="bg-background flex-1">
      <Screen>
        <Card>
          <CardHeader className="flex-row items-start">
            <View className="flex-1 gap-1.5">
              <CardDescription>Time saved per day</CardDescription>
              <CardTitle className="text-2xl">{a.timeSavingMinutes ? formatMinutes(a.timeSavingMinutes) : 'Not set'}</CardTitle>
            </View>
            <Button size="sm" variant="outline" onPress={openTime}>
              <Text>{a.timeSavingMinutes ? 'Edit' : 'Set'}</Text>
            </Button>
          </CardHeader>
          {a.timeSavingMinutes > 0 && days > 0 && (
            <CardContent>
              <Text variant="muted">
                About <Text className="text-sm font-semibold">{formatMinutes(a.timeSavingMinutes * days)}</Text> back {overDays}.
              </Text>
            </CardContent>
          )}
        </Card>

        <View className="mt-2 flex-row items-center">
          <SectionLabel className="flex-1">Other savings</SectionLabel>
          <Button size="sm" variant="ghost" onPress={() => openSaving(null)}>
            <Icon as={Plus} size={14} />
            <Text>Add</Text>
          </Button>
        </View>

        {a.savings.length === 0 ? (
          <Card>
            <CardContent>
              <Text variant="muted">Track money or anything else you no longer spend, like $12 a day or 10 cigarettes a day.</Text>
            </CardContent>
          </Card>
        ) : (
          <Card className="gap-0 py-2">
            {a.savings.map((s, i) => (
              <View key={s.name}>
                {i > 0 && <Separator />}
                <View className="flex-row items-center gap-1 py-3 pl-6 pr-3">
                  <View className="flex-1 gap-1">
                    <Text className="font-medium">{s.name}</Text>
                    <Text variant="muted" className="text-xs">{formatAmount(s.amount)} {s.unit} per day</Text>
                    {days > 0 && (
                      <Text className="text-xs font-semibold">{formatAmount(s.amount * days)} {s.unit} saved {overDays}</Text>
                    )}
                  </View>
                  <Button variant="ghost" size="icon" accessibilityLabel="Edit" onPress={() => openSaving(i)}>
                    <Icon as={Pencil} size={16} className="text-muted-foreground" />
                  </Button>
                  <Button variant="ghost" size="icon" accessibilityLabel="Delete" onPress={() => onDelete(i)}>
                    <Icon as={Trash2} size={16} className="text-muted-foreground" />
                  </Button>
                </View>
              </View>
            ))}
          </Card>
        )}
      </Screen>

      <Dialog open={timeOpen} onOpenChange={setTimeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Time saved per day</DialogTitle>
          </DialogHeader>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field nativeID="hours" label="Hours" keyboardType="number-pad" value={hours} onChangeText={(v) => setHours(v.replace(/[^0-9]/g, ''))} />
            </View>
            <View className="flex-1">
              <Field nativeID="minutes" label="Minutes" keyboardType="number-pad" value={minutes} onChangeText={(v) => setMinutes(v.replace(/[^0-9]/g, ''))} />
            </View>
          </View>
          <DialogFooter>
            <Button onPress={saveTime}><Text>Save</Text></Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editing} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing?.index == null ? 'New saving' : 'Edit saving'}</DialogTitle>
          </DialogHeader>
          <Field nativeID="saving-name" label="What" placeholder="e.g. Money" value={name} onChangeText={setName} error={errors.name} />
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field nativeID="saving-amount" label="Per day" placeholder="12.50" keyboardType="decimal-pad" value={amount} onChangeText={setAmount} error={errors.amount} />
            </View>
            <View className="flex-1">
              <Field nativeID="saving-unit" label="Unit" placeholder="$" value={unit} onChangeText={setUnit} error={errors.unit} />
            </View>
          </View>
          <DialogFooter>
            <Button onPress={saveSaving}><Text>Save</Text></Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  );
}
