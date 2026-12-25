import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  StyleSheet,
  View,
} from 'react-native';
import { HEX } from '../theme';
import { LootMark } from './LootMark';
import { HazardStripes, Txt } from './ui';

export function StartupScreen({
  onAnimationComplete,
}: {
  onAnimationComplete: () => void;
}) {
  const [entrance] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let animation: Animated.CompositeAnimation | undefined;
    let active = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduceMotion) => {
        if (!active) {
          return;
        }
        // Entrada em degraus, como uma imagem sendo renderizada.
        animation = Animated.timing(entrance, {
          toValue: 1,
          duration: reduceMotion ? 0 : 800,
          easing: (value: number) => Math.floor(value * 6) / 6,
          useNativeDriver: true,
        });
        animation.start(({ finished }) => {
          if (finished) {
            onAnimationComplete();
          }
        });
      });

    return () => {
      active = false;
      animation?.stop();
    };
  }, [entrance, onAnimationComplete]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.center, { opacity: entrance }]}>
        <LootMark size={112} />
        <Txt size={44} weight="bold" style={styles.logo}>LOOT_</Txt>
        <Txt color={HEX.acid} size={13} weight="medium">SISTEMA FINANCEIRO</Txt>
        <Txt color={HEX.ash} size={11} style={styles.loading}>&gt; carregando dados locais...</Txt>
        <ActivityIndicator color={HEX.acid} size="small" />
      </Animated.View>
      <View style={styles.stripes}>
        <HazardStripes height={28} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: HEX.void,
    flex: 1,
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
  },
  logo: {
    marginTop: 24,
  },
  loading: {
    marginBottom: 14,
    marginTop: 36,
  },
  stripes: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
  },
});
