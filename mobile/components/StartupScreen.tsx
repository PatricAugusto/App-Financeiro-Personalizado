import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { HEX } from '../theme';
import { LootMark } from './LootMark';

export function StartupScreen({
  onAnimationComplete,
}: {
  onAnimationComplete: () => void;
}) {
  const [entrance] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(0.85));

  useEffect(() => {
    const entranceAnimation = Animated.parallel([
      Animated.timing(entrance, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(pulse, {
        toValue: 1,
        speed: 12,
        bounciness: 9,
        useNativeDriver: true,
      }),
    ]);
    let pulseAnimation: Animated.CompositeAnimation | undefined;

    entranceAnimation.start(({ finished }) => {
      if (!finished) {
        return;
      }

      onAnimationComplete();
      pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1.045,
            duration: 850,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(pulse, {
            toValue: 1,
            duration: 850,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      );
      pulseAnimation.start();
    });

    return () => {
      entranceAnimation.stop();
      pulseAnimation?.stop();
    };
  }, [entrance, onAnimationComplete, pulse]);

  const entranceStyle = {
    opacity: entrance,
    transform: [
      {
        scale: entrance.interpolate({
          inputRange: [0, 1],
          outputRange: [0.72, 1],
        }),
      },
    ],
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.mark, entranceStyle]}>
        <Animated.View style={[styles.halo, { transform: [{ scale: pulse }] }]} />
        <LootMark size={190} />
      </Animated.View>
      <Animated.View style={entranceStyle}>
        <Text style={styles.logo}>
          LOOT<Text style={styles.logoAccent}> ✦</Text>
        </Text>
        <Text style={styles.caption}>SUA JORNADA FINANCEIRA</Text>
      </Animated.View>
      <Text style={styles.loading}>PREPARANDO SUA JORNADA</Text>
      <ActivityIndicator color={HEX.lime} size="small" style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: HEX.background,
    flex: 1,
    justifyContent: 'center',
  },
  mark: {
    alignItems: 'center',
    height: 220,
    justifyContent: 'center',
    width: 220,
  },
  halo: {
    position: 'absolute',
    width: 186,
    height: 186,
    borderRadius: 93,
    backgroundColor: 'rgba(217,179,92,0.10)',
  },
  logo: {
    color: HEX.parchment,
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: -2,
    marginTop: 16,
  },
  logoAccent: {
    color: HEX.gold,
  },
  caption: {
    color: HEX.muted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginTop: 4,
  },
  loading: {
    color: HEX.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginTop: 32,
  },
  loader: {
    marginTop: 12,
  },
});
