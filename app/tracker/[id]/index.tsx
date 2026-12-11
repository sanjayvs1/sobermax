import { Stack, router } from 'expo-router';
import { CircleStop, FileText, Flag, GitCommitVertical, Play, RotateCcw, Trash2, Wallet } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { ChoiceDialog, Empty, ListItem, PriorityBadge, Screen } from '@/components/app';
import { useDialogs } from '@/components/dialogs';
import { NoteDialog } from '@/components/NoteDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { currentStatus, lastAttempt, recentAverage, relapse, stop } from '@/lib/addiction';
import { useNow, useStore } from '@/lib/store';
import { formatDate, formatDateTime, formatDuration, formatRange, progressList } from '@/lib/time';
import { PRIORITY_LABELS, type Priority } from '@/lib/types';
import { useTracker } from '@/lib/useTracker';

export default function TrackerScreen() {
  const now = useNow();
  const a = useTracker();
  const { settings, update, remove } = useStore();
  const { confirm, toast } = useDialogs();
  const [priorityOpen, setPriorityOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);

  if (!a) {
    return (
      <Screen>
        <Empty icon={Trash2} title="Tracker not found" description="It may have been deleted." />
      </Screen>
    );
  }

  const status = currentStatus(a, now);
  const attempt = lastAttempt(a);
  const avg = recentAverage(a, settings.averageWindow);
  const base = `/tracker/${a.id}` as const;

  const onRelapse = async () => {
    const ok = await confirm({
      title: 'Log a relapse?',
      message: `This ends your current streak for “${a.name}” and starts a new one now. Be kind to yourself — every attempt counts.`,
      confirmLabel: 'Log relapse',
      destructive: true,
    });
    if (!ok) return;
    update(a.id, (x) => relapse(x));
    if (settings.addNoteAfterRelapse) setNoteOpen(true);
  };

  const onStart = async () => {
    const ok = await confirm({ title: 'Start tracking now?', message: `Your streak for “${a.name}” will start from this moment.`, confirmLabel: 'Start' });
    if (ok) update(a.id, (x) => relapse(x));
  };

  const onStop = async () => {
    const ok = await confirm({
      title: 'Stop tracking?',
      message: `The current attempt for “${a.name}” ends now and no new one starts. You can start again any time.`,
      confirmLabel: 'Stop',
      destructive: true,
    });
    if (!ok) return;
    update(a.id, (x) => stop(x));
    if (settings.addNoteAfterRelapse) setNoteOpen(true);
  };

  const onDelete = async () => {
    const ok = await confirm({
      title: `Delete “${a.name}”?`,
      message: 'Its history, notes, milestones and savings are removed from this device. This cannot be undone.',
      confirmLabel: 'Delete',
      destructive: true,
    });
    if (!ok) return;
    router.back();
    remove(a.id);
  };

  const onTimeline = () => {
    if (status === 'Future') toast(`“${a.name}” isn't being tracked yet.`);
    else router.push(`${base}/timeline`);
  };

  return (
    <View className="bg-background flex-1">
      <Stack.Screen
        options={{
          title: a.name,
          headerRight: () => (
            <Button variant="ghost" size="icon" accessibilityLabel="Delete tracker" onPress={onDelete}>
              <Icon as={Trash2} size={18} className="text-destructive" />
            </Button>
          ),
        }}
      />
      <Screen>
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardDescription className="text-xs font-medium uppercase tracking-wider">
              {status === 'Ongoing' ? 'Sober for' : status === 'Future' ? 'Starts in' : 'Stopped'}
            </CardDescription>
            <PriorityBadge priority={a.priority} suffix=" priority" onPress={() => setPriorityOpen(true)} />
          </CardHeader>
          <CardContent className="gap-2">
            {status === 'Ongoing' && (
              <>
                <Text variant="h3">{formatRange(attempt.start, now)}</Text>
                <Text variant="muted">Since {formatDateTime(attempt.start, settings.dateFormat)}</Text>
                <View className="mt-4 gap-4">
                  {progressList(attempt.start, now).map((p) => (
                    <View key={p.label.replace(/^\d+ /, '')} className="gap-2">
                      <Text variant="small">{p.label}</Text>
                      <Progress value={p.progress * 100} />
                    </View>
                  ))}
                </View>
              </>
            )}
            {status === 'Future' && (
              <>
                <Text variant="h3">{formatRange(now, attempt.start)}</Text>
                <Text variant="muted">Tracking begins {formatDateTime(attempt.start, settings.dateFormat)}</Text>
              </>
            )}
            {status === 'Stopped' && (
              <>
                <Text variant="h3">On {formatDate(attempt.end, settings.dateFormat)}</Text>
                <Text variant="muted">Your last attempt lasted {formatRange(attempt.start, attempt.end)}.</Text>
              </>
            )}
          </CardContent>
        </Card>

        {status === 'Ongoing' ? (
          <View className="flex-row gap-2">
            <Button variant="destructive" className="flex-1" onPress={onRelapse}>
              <Icon as={RotateCcw} size={16} />
              <Text>I relapsed</Text>
            </Button>
            <Button variant="outline" className="flex-1" onPress={onStop}>
              <Icon as={CircleStop} size={16} />
              <Text>Stop</Text>
            </Button>
          </View>
        ) : (
          <Button onPress={onStart}>
            <Icon as={Play} size={16} />
            <Text>Start tracking now</Text>
          </Button>
        )}

        {avg !== null && (
          <Card className="gap-2">
            <CardHeader>
              <CardDescription>Recent average</CardDescription>
              <CardTitle className="text-lg">{formatDuration(avg)}</CardTitle>
            </CardHeader>
            <CardContent>
              <Text variant="muted" className="text-xs">Across your last {settings.averageWindow} finished attempts</Text>
            </CardContent>
          </Card>
        )}

        <Card className="gap-0 py-2">
          <ListItem icon={GitCommitVertical} title="Timeline" description={countLabel(a.history.length, 'attempt')} onPress={onTimeline} />
          <Separator />
          <ListItem icon={FileText} title="Daily notes" description={countLabel(Object.keys(a.dailyNotes).length, 'note')} onPress={() => router.push(`${base}/notes`)} />
          <Separator />
          <ListItem icon={Flag} title="Milestones" description={countLabel(a.milestones.length, 'milestone')} onPress={() => router.push(`${base}/milestones`)} />
          <Separator />
          <ListItem icon={Wallet} title="Savings" description="Time and money you get back" onPress={() => router.push(`${base}/savings`)} />
        </Card>
      </Screen>

      <ChoiceDialog
        open={priorityOpen}
        onOpenChange={setPriorityOpen}
        title="Priority"
        options={PRIORITY_LABELS.map((label, i) => ({ label, value: i as Priority }))}
        value={a.priority}
        onChange={(p) => {
          update(a.id, (x) => ({ ...x, priority: p }));
          toast('Priority updated');
        }}
      />

      <NoteDialog addiction={a} open={noteOpen} onClose={() => setNoteOpen(false)} afterRelapse />
    </View>
  );
}

function countLabel(n: number, word: string) {
  return n === 0 ? `No ${word}s yet` : `${n} ${word}${n === 1 ? '' : 's'}`;
}
