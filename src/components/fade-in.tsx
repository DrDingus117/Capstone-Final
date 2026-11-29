import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Platform, StyleProp, ViewStyle } from 'react-native';

// Fades its content in while sliding it up a few pixels. Used on the Locations cards.
export default function FadeIn({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const lift = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 450, delay, useNativeDriver }),
      Animated.timing(lift, { toValue: 0, duration: 450, delay, useNativeDriver }),
    ]).start();
  }, [delay, opacity, lift]);

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY: lift }] }]}>
      {children}
    </Animated.View>
  );
}
