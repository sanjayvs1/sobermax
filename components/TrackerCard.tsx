import { router } from 'expo-router';
import { ChevronRight, TrendingUp } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { PriorityBadge } from '@/components/app';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { currentStatus, lastAttempt, recentAverage } from '@/lib/addiction';
import { useNow, useStore } from '@/lib/store';
import { breakdown, formatDate, formatDuration, formatRange } from '@/lib/time';
import type { Addiction } from '@/lib/types';

export function TrackerCard({ addiction }: { addiction: Addiction }) {
  const now = useNow();
  const { settings } = useStore();
  const status = currentStatus(addiction, now);
  const attempt = lastAttempt(addiction);
  const avg = recentAverage(addiction, settings.averageWindow);

  let headline: string;
  let unit = '';
  let detail: string;
  if (status === 'Ongoing') {
    const b = breakdown(attempt.start, now);
    const days = Math.floor((now - attempt.start) / 86400000);
    headline = days > 0 ? String(days) : `${b.hours}h ${b.minutes}m`;
    unit = days > 0 ? (days === 1 ? 'day' : 'days') : '';
    detail = formatRange(attempt.start, now);
  } else if (status === 'Future') {
    headline = 'Upcoming';
    detail = `Starts in ${formatRange(now, attempt.start)}`;
  } else {
    headline = 'Stopped';
    detail = `On ${formatDate(attempt.end, settings.dateFormat)} · lasted ${formatRange(attempt.start, attempt.end)}`;
  }

  return (
    <Pressable onPress={() => router.push(`/tracker/${addiction.id}`)} className="web:hover:opacity-90 active:opacity-80">
      <Card className="gap-4">
        <CardHeader className="flex-row items-center gap-2">
          <CardTitle className="flex-1" numberOfLines={1}>{addiction.name}</CardTitle>
          <PriorityBadge priority={addiction.priority} />
          <Icon as={ChevronRight} size={16} className="text-muted-foreground" />
        </CardHeader>
        <CardContent className="gap-2">
          <View className="flex-row items-baseline gap-2">
            <Text className={status === 'Ongoing' ? 'text-4xl font-bold tracking-tight' : 'text-muted-foreground text-2xl font-semibold'}>
              {headline}
            </Text>
            {unit ? <Text variant="muted" className="text-base">{unit}</Text> : null}
          </View>
          <CardDescription>{detail}</CardDescription>
          {avg !== null && (
            <View className="flex-row items-center gap-1.5 pt-1">
              <Icon as={TrendingUp} size={12} className="text-muted-foreground" />
              <Text variant="muted" className="text-xs">Recent average: {formatDuration(avg)}</Text>
            </View>
          )}
        </CardContent>
      </Card>
    </Pressable>
  );
}
