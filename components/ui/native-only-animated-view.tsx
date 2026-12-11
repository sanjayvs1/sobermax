import * as React from 'react';
import { Platform } from 'react-native';
import Animated from 'react-native-reanimated';

/** Animated.View on native; on web just renders its children (CSS handles animation there). */
function NativeOnlyAnimatedView(props: React.ComponentProps<typeof Animated.View>) {
  if (Platform.OS === 'web') {
    return <>{props.children as React.ReactNode}</>;
  }
  return <Animated.View {...props} />;
}

export { NativeOnlyAnimatedView };
