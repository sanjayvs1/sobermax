import { Calculator, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Empty, Screen } from '@/components/app';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { averageDuration, completedIndices, currentStatus } from '@/lib/addiction';
import { useNow, useStore } from '@/lib/store';
import { formatApprox, formatDateTime, formatDuration, formatRange } from '@/lib/time';
import { useTracker } from '@/lib/useTracker';
import { cn } from '@/lib/utils';

export default function TimelineScreen() {
  const now = useNow();
  const a = useTracker();
  const { settings } = useStore();
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<number[]>([]);

  if (!a) return <Screen><Empty icon={Trash2} title="Tracker not found" description="It may have been deleted." /></Screen>;

  const completed = completedIndices(a);
  const status = currentStatus(a, now);
  const sortedSel = [...selected].sort((x, y) => x - y);
  const avg = selected.length >= 2 ? averageDuration(a, sortedSel) : null;
  const longest = completed.reduce<number | null>((best, i) => {
    const d = a.history[i].end - a.history[i].start;
    return best === null || d > best ? d : best;
  }, null);

  const toggle = (i: number) => setSelected((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]));

  // Newest first.
  const items = a.history.map((h, i) => ({ ...h, i })).reverse();

  return (
    <Screen>
      <View className="flex-row gap-4">
        <Card className="flex-1 gap-2">
          <CardHeader>
            <CardDescription>Attempts</CardDescription>
            <CardTitle className="text-2xl">{a.history.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="flex-1 gap-2">
          <CardHeader>
            <CardDescription>Longest</CardDescription>
            <CardTitle className="text-lg">{longest === null ? '—' : formatApprox(longest)}</CardTitle>
          </CardHeader>
        </Card>
      </View>

      {completed.length >= 2 && (
        <Card className="gap-3">
          <CardHeader className="flex-row items-center gap-2">
            <Icon as={Calculator} size={16} />
            <CardTitle className="flex-1">Average duration</CardTitle>
            <Button
              size="sm"
              variant={selecting ? 'secondary' : 'outline'}
              onPress={() => { setSelecting(!selecting); if (selecting) setSelected([]); }}>
              <Text>{selecting ? 'Done' : 'Choose attempts'}</Text>
            </Button>
          </CardHeader>
          <CardContent>
            <Text variant="muted">
              {!selecting
                ? `All finished attempts: ${formatDuration(averageDuration(a, completed)!)}`
                : selected.length < 2
                  ? 'Tick at least two finished attempts below.'
                  : `Attempts ${sortedSel.map((i) => i + 1).join(', ')}: ${formatDuration(avg!)}`}
            </Text>
          </CardContent>
        </Card>
      )}

      <View>
        {items.map((h, idx) => {
          const running = h.end === 0 && status === 'Ongoing';
          const selectable = selecting && completed.includes(h.i);
          const isSelected = selected.includes(h.i);
          const last = idx === items.length - 1;
          return (
            <Pressable key={h.start} disabled={!selectable} onPress={() => toggle(h.i)} className="flex-row gap-3">
              <View className="w-4 items-center">
                <View className={cn('mt-7 size-3 rounded-full border-2', running ? 'bg-primary border-primary' : 'bg-background border-border')} />
                {!last && <View className="bg-border w-px flex-1" />}
              </View>
              <Card className={cn('mb-3 flex-1 gap-2 py-4', isSelected && 'border-primary')}>
                <CardHeader className="flex-row items-center gap-2 px-4">
                  <CardDescription className="flex-1 text-xs font-medium uppercase tracking-wider">Attempt {h.i + 1}</CardDescription>
                  {running && <Badge><Text>Ongoing</Text></Badge>}
                  {selectable && <Checkbox checked={isSelected} onCheckedChange={() => toggle(h.i)} />}
                </CardHeader>
                <CardContent className="gap-1 px-4">
                  <Text className="font-medium">
                    {running ? formatRange(h.start, now) : h.end ? formatRange(h.start, h.end) : 'Not started'}
                  </Text>
                  <Text variant="muted" className="text-xs">
                    {formatDateTime(h.start, settings.dateFormat, true)}
                    {h.end ? `  →  ${formatDateTime(h.end, settings.dateFormat, true)}` : running ? '  →  now' : ''}
                  </Text>
                </CardContent>
              </Card>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
