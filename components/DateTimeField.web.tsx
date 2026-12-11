import { createElement } from 'react';
import { View } from 'react-native';

import { useScheme } from '@/lib/theme';
import { dateKey, formatTime } from '@/lib/time';

type Mode = 'date' | 'time';

/** Web version: the browser's native date/time input, styled like the shadcn Input. */
export function DateTimeField({ mode, value, onChange, maximumDate }: {
  mode: Mode; value: Date; onChange: (d: Date) => void; maximumDate?: Date;
}) {
  const scheme = useScheme();
  const inputValue = mode === 'date' ? dateKey(value) : formatTime(value);

  const handle = (e: { target: { value: string } }) => {
    const v = e.target.value;
    if (!v) return;
    const next = new Date(value);
    if (mode === 'date') {
      const [y, m, d] = v.split('-').map(Number);
      next.setFullYear(y, m - 1, d);
    } else {
      const [h, min] = v.split(':').map(Number);
      next.setHours(h, min, 0, 0);
    }
    onChange(next);
  };

  return (
    <View className="flex-1">
      {createElement('input', {
        type: mode,
        value: inputValue,
        max: mode === 'date' && maximumDate ? dateKey(maximumDate) : undefined,
        onChange: handle,
        className:
          'dark:bg-input/30 border-input bg-background text-foreground h-9 w-full min-w-0 rounded-md border px-3 py-1 text-sm shadow-sm shadow-black/5 outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
        style: { colorScheme: scheme, fontFamily: 'inherit' },
      })}
    </View>
  );
}
