import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Path, Polygon, Rect } from 'react-native-svg';
import { HEX } from '../theme';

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
        <Svg height={220} viewBox="0 0 220 220" width={220}>
          <Circle
            cx={110}
            cy={110}
            fill="#191A15"
            r={88}
            stroke="#34342D"
            strokeWidth={2}
          />
          <Circle
            cx={110}
            cy={110}
            fill="none"
            r={73}
            stroke={HEX.lime}
            strokeOpacity={0.18}
            strokeWidth={1.5}
          />
          <Path
            d="M74 61v98m8-49 66-49m-66 49 66 49"
            fill="none"
            stroke={HEX.background}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={34}
          />
          <Path
            d="M74 61v98m8-49 66-49m-66 49 66 49"
            fill="none"
            stroke={HEX.lime}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={23}
          />
          <Polygon
            fill={HEX.pink}
            points="164,41 168,51 179,52 171,59 173,70 164,64 155,70 157,59 149,52 160,51"
          />
          <Rect
            fill={HEX.blue}
            height={7}
            rx={3.5}
            transform="rotate(-35 51 171)"
            width={28}
            x={37}
            y={167}
          />
        </Svg>
      </Animated.View>
      <Animated.View style={entranceStyle}>
        <Text style={styles.logo}>
          KANE<Text style={styles.logoAccent}>.</Text>
        </Text>
        <Text style={styles.caption}>FINANÇAS NO SEU RITMO</Text>
      </Animated.View>
      <Text style={styles.loading}>CARREGANDO SEU RITMO</Text>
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
    backgroundColor: 'rgba(213,255,54,0.07)',
  },
  logo: {
    color: '#F6F4EA',
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: -2,
    marginTop: 16,
  },
  logoAccent: {
    color: HEX.pink,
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
