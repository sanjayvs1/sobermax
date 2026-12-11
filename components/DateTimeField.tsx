import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Calendar, Clock } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useStore } from '@/lib/store';
import { useScheme } from '@/lib/theme';
import { formatDate, formatTime } from '@/lib/time';

type Mode = 'date' | 'time';

/** An outline Button that opens the platform's date or time picker. */
export function DateTimeField({ mode, value, onChange, maximumDate }: {
  mode: Mode; value: Date; onChange: (d: Date) => void; maximumDate?: Date;
}) {
  const scheme = useScheme();
  const { settings } = useStore();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);

  const label = mode === 'date' ? formatDate(value, settings.dateFormat) : formatTime(value);

  const handleAndroid = (e: DateTimePickerEvent, d?: Date) => {
    setOpen(false);
    if (e.type === 'set' && d) onChange(d);
  };

  return (
    <>
      <Button variant="outline" className="flex-1 justify-start" onPress={() => { setDraft(value); setOpen(true); }}>
        <Icon as={mode === 'date' ? Calendar : Clock} size={16} className="text-muted-foreground" />
        <Text className="font-normal">{label}</Text>
      </Button>

      {open && Platform.OS === 'android' && (
        <DateTimePicker value={value} mode={mode} is24Hour onChange={handleAndroid} maximumDate={maximumDate} />
      )}

      {Platform.OS === 'ios' && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{mode === 'date' ? 'Pick a date' : 'Pick a time'}</DialogTitle>
            </DialogHeader>
            <View className="items-center">
              <DateTimePicker
                value={draft}
                mode={mode}
                display={mode === 'date' ? 'inline' : 'spinner'}
                onChange={(_, d) => d && setDraft(d)}
                maximumDate={maximumDate}
                themeVariant={scheme}
              />
            </View>
            <DialogFooter>
              <Button onPress={() => { onChange(draft); setOpen(false); }}>
                <Text>Done</Text>
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
