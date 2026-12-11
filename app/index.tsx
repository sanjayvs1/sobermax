import { Stack, router } from 'expo-router';
import { Leaf, Plus, Settings } from 'lucide-react-native';
import { View } from 'react-native';

import { Empty, Fab, Screen } from '@/components/app';
import { TrackerCard } from '@/components/TrackerCard';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useStore } from '@/lib/store';

export default function HomeScreen() {
  const { addictions } = useStore();

  return (
    <View className="bg-background flex-1">
      <Stack.Screen
        options={{
          headerRight: () => (
            <Button variant="ghost" size="icon" accessibilityLabel="Settings" onPress={() => router.push('/settings')}>
              <Icon as={Settings} size={20} />
            </Button>
          ),
        }}
      />
      <Screen>
        {addictions.length === 0 ? (
          <Empty
            icon={Leaf}
            title="Nothing tracked yet"
            description="Add something you want to stay away from. Everything stays on this device."
            action={
              <Button onPress={() => router.push('/new')}>
                <Icon as={Plus} size={16} />
                <Text>Add a tracker</Text>
              </Button>
            }
          />
        ) : (
          addictions.map((a) => <TrackerCard key={a.id} addiction={a} />)
        )}
      </Screen>
      {addictions.length > 0 && <Fab icon={Plus} label="New" onPress={() => router.push('/new')} />}
    </View>
  );
}
