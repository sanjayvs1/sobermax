import { Stack, router } from 'expo-router';
import { CircleHelp } from 'lucide-react-native';

import { Empty, Screen } from '@/components/app';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

export default function NotFoundScreen() {
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Not found' }} />
      <Empty
        icon={CircleHelp}
        title="This page doesn't exist"
        description="It may have been deleted."
        action={<Button onPress={() => router.replace('/')}><Text>Go home</Text></Button>}
      />
    </Screen>
  );
}
