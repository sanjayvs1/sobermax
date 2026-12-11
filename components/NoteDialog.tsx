import { useState } from 'react';
import { View } from 'react-native';

import { DateTimeField } from '@/components/DateTimeField';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { useStore } from '@/lib/store';
import { dateKey, parseDateKey } from '@/lib/time';
import type { Addiction } from '@/lib/types';

/**
 * Add or edit a daily note.
 * - `date` fixed → editing that day's note.
 * - `afterRelapse` → the prompt shown right after a relapse, with a "don't ask again" switch.
 */
export function NoteDialog({ addiction, open, onClose, date, afterRelapse }: {
  addiction: Addiction;
  open: boolean;
  onClose: () => void;
  date?: string;
  afterRelapse?: boolean;
}) {
  const { update, setSettings } = useStore();
  const [day, setDay] = useState(date ?? dateKey());
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [dontAsk, setDontAsk] = useState(false);

  // Reset the form each time the dialog opens (or opens for a different note).
  const session = open ? (date ?? 'new') : null;
  const [lastSession, setLastSession] = useState<string | null>(null);
  if (session !== lastSession) {
    setLastSession(session);
    if (session !== null) {
      const d = date ?? dateKey();
      setDay(d);
      setText(addiction.dailyNotes[d] ?? '');
      setError(null);
      setDontAsk(false);
    }
  }

  const pickDay = (d: Date) => {
    const key = dateKey(d);
    setDay(key);
    if (addiction.dailyNotes[key]) setText(addiction.dailyNotes[key]);
  };

  const close = () => {
    if (afterRelapse && dontAsk) setSettings({ addNoteAfterRelapse: false });
    onClose();
  };

  const save = () => {
    if (!text.trim()) {
      setError('Write something first.');
      return;
    }
    update(addiction.id, (a) => ({ ...a, dailyNotes: { ...a.dailyNotes, [day]: text.trim() } }));
    close();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) close(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{afterRelapse ? 'Write about today?' : date ? 'Edit note' : 'New note'}</DialogTitle>
          {afterRelapse && (
            <DialogDescription>
              {"Writing down what happened can help you spot patterns. It's saved in Daily notes under today's date."}
            </DialogDescription>
          )}
        </DialogHeader>

        {!date && !afterRelapse && (
          <View className="gap-2">
            <Label>Date</Label>
            <View className="flex-row">
              <DateTimeField mode="date" value={parseDateKey(day)} onChange={pickDay} maximumDate={new Date()} />
            </View>
          </View>
        )}

        <View className="gap-2">
          <Label nativeID="note-text">Note</Label>
          <Textarea
            aria-labelledby="note-text"
            placeholder="How did today go?"
            value={text}
            onChangeText={(v) => { setText(v); setError(null); }}
            className="min-h-28"
          />
          {error ? <Text className="text-destructive text-sm">{error}</Text> : null}
        </View>

        {afterRelapse && (
          <View className="flex-row items-center justify-between">
            <Label nativeID="dont-ask" onPress={() => setDontAsk(!dontAsk)}>{"Don't ask me again"}</Label>
            <Switch checked={dontAsk} onCheckedChange={setDontAsk} aria-labelledby="dont-ask" />
          </View>
        )}

        <DialogFooter>
          <Button variant="outline" onPress={close}>
            <Text>{afterRelapse ? 'Skip' : 'Cancel'}</Text>
          </Button>
          <Button onPress={save}>
            <Text>Save note</Text>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
