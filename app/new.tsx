import { router } from 'expo-router';
import { Check, Info, RotateCcw } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Field, Screen } from '@/components/app';
import { DateTimeField } from '@/components/DateTimeField';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { createAddiction } from '@/lib/addiction';
import { useNow, useStore } from '@/lib/store';
import { PRIORITY_LABELS, type Priority } from '@/lib/types';

export default function NewTrackerScreen() {
  const { addictions, add } = useStore();
  const [name, setName] = useState('');
  const [start, setStart] = useState(() => new Date());
  const [priority, setPriority] = useState<Priority>(1);
  const [error, setError] = useState<string | null>(null);
  const now = useNow();

  const isFuture = start.getTime() > now;

  const create = () => {
    const trimmed = name.trim();
    if (!trimmed) return setError('Give it a name.');
    if (addictions.some((a) => a.name.toLowerCase() === trimmed.toLowerCase())) {
      return setError('You already track something with this name.');
    }
    add(createAddiction(trimmed, start.getTime(), priority));
    router.back();
  };

  return (
    <Screen className="gap-6">
      <Field
        nativeID="tracker-name"
        label="What are you staying away from?"
        placeholder="e.g. Alcohol, Smoking, Social media"
        value={name}
        autoFocus
        onChangeText={(v) => { setName(v); setError(null); }}
        error={error}
        returnKeyType="done"
        onSubmitEditing={create}
      />

      <View className="gap-2">
        <Label>Sober since</Label>
        <View className="flex-row gap-2">
          <DateTimeField mode="date" value={start} onChange={setStart} />
          <DateTimeField mode="time" value={start} onChange={setStart} />
        </View>
        <Button variant="link" size="sm" className="self-start px-0" onPress={() => setStart(new Date())}>
          <Icon as={RotateCcw} size={14} />
          <Text>Set to now</Text>
        </Button>
      </View>

      {isFuture && (
        <Card className="py-4">
          <CardContent className="flex-row gap-3 px-4">
            <Icon as={Info} size={16} className="mt-0.5" />
            <Text variant="muted" className="flex-1">This is in the future. Tracking starts automatically at that time.</Text>
          </CardContent>
        </Card>
      )}

      <View className="gap-2">
        <Label>Priority</Label>
        <ToggleGroup
          type="single"
          variant="outline"
          className="w-full"
          value={String(priority)}
          onValueChange={(v) => { if (v) setPriority(Number(v) as Priority); }}>
          {PRIORITY_LABELS.map((label, i) => (
            <ToggleGroupItem key={label} value={String(i)} isFirst={i === 0} isLast={i === PRIORITY_LABELS.length - 1} className="flex-1" aria-label={label}>
              <Text>{label}</Text>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </View>

      <Button size="lg" onPress={create}>
        <Icon as={Check} size={16} />
        <Text>Start tracking</Text>
      </Button>
    </Screen>
  );
}
