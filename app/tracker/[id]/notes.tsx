import { ChevronDown, ChevronUp, FileText, Pencil, SquarePen, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Empty, Fab, Screen } from '@/components/app';
import { useDialogs } from '@/components/dialogs';
import { NoteDialog } from '@/components/NoteDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { sortedNotes } from '@/lib/addiction';
import { useStore } from '@/lib/store';
import { formatDate, parseDateKey } from '@/lib/time';
import { useTracker } from '@/lib/useTracker';

export default function NotesScreen() {
  const a = useTracker();
  const { settings, update } = useStore();
  const { confirm } = useDialogs();
  const [dialog, setDialog] = useState<{ open: boolean; date?: string }>({ open: false });
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  if (!a) return <Screen><Empty icon={Trash2} title="Tracker not found" description="It may have been deleted." /></Screen>;

  const notes = sortedNotes(a, settings.sortNotes);

  const onDelete = async (date: string) => {
    const label = formatDate(parseDateKey(date), settings.dateFormat);
    const ok = await confirm({ title: 'Delete note?', message: `The note for ${label} will be removed.`, confirmLabel: 'Delete', destructive: true });
    if (!ok) return;
    update(a.id, (x) => {
      const { [date]: _removed, ...rest } = x.dailyNotes;
      return { ...x, dailyNotes: rest };
    });
  };

  return (
    <View className="bg-background flex-1">
      <Screen>
        {notes.length === 0 ? (
          <Empty
            icon={FileText}
            title="No notes yet"
            description="Jot down how each day went: cravings, wins, what helped."
            action={
              <Button onPress={() => setDialog({ open: true })}>
                <Icon as={SquarePen} size={16} />
                <Text>Write a note</Text>
              </Button>
            }
          />
        ) : (
          notes.map(([date, text]) => {
            const open = expanded[date] ?? true;
            return (
              <Card key={date} className="gap-3 py-4">
                <CardHeader className="flex-row items-center gap-1 px-4">
                  <CardTitle className="flex-1">{formatDate(parseDateKey(date), settings.dateFormat)}</CardTitle>
                  <Button variant="ghost" size="icon" accessibilityLabel="Edit note" onPress={() => setDialog({ open: true, date })}>
                    <Icon as={Pencil} size={16} className="text-muted-foreground" />
                  </Button>
                  <Button variant="ghost" size="icon" accessibilityLabel="Delete note" onPress={() => onDelete(date)}>
                    <Icon as={Trash2} size={16} className="text-muted-foreground" />
                  </Button>
                  <Button variant="ghost" size="icon" accessibilityLabel={open ? 'Collapse' : 'Expand'} onPress={() => setExpanded((e) => ({ ...e, [date]: !open }))}>
                    <Icon as={open ? ChevronUp : ChevronDown} size={16} className="text-muted-foreground" />
                  </Button>
                </CardHeader>
                {open && (
                  <CardContent className="px-4">
                    <Text className="leading-6">{text}</Text>
                  </CardContent>
                )}
              </Card>
            );
          })
        )}
      </Screen>
      {notes.length > 0 && <Fab icon={SquarePen} label="Note" onPress={() => setDialog({ open: true })} />}
      <NoteDialog addiction={a} open={dialog.open} date={dialog.date} onClose={() => setDialog({ open: false })} />
    </View>
  );
}
