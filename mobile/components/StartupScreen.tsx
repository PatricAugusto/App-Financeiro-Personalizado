import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Polygon, Rect } from 'react-native-svg';
import { HEX } from '../theme';

export function StartupScreen() {
  return (
    <View style={styles.container}>
      <Svg height={220} viewBox="0 0 220 220" width={220}>
        <Path
          d="M37 66 66 43l29 13 27-24 23 25 36 2-13 31 16 28-34 11-11 34-32-14-29 17-17-31-34-8 9-33Z"
          fill={HEX.pink}
          opacity={0.9}
        />
        <Circle cx={109} cy={105} fill={HEX.lime} r={62} />
        <Path
          d="m76 119 26-51 8 20 24-19-18 54-9-20-31 31Z"
          fill={HEX.background}
        />
        <Polygon
          fill={HEX.orange}
          points="177,35 181,47 194,47 184,55 188,68 177,60 166,68 170,55 160,47 173,47"
        />
        <Rect fill={HEX.blue} height={9} rx={4.5} transform="rotate(-35 49 151)" width={43} x={28} y={147} />
      </Svg>
      <Text style={styles.logo}>
        KANE<Text style={styles.logoAccent}>.</Text>
      </Text>
      <Text style={styles.caption}>FINANÇAS NO SEU RITMO</Text>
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
  loader: {
    marginTop: 32,
  },
});
