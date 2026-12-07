import Svg, { Circle, Path, Polygon, Rect } from 'react-native-svg';
import { HEX } from '../theme';

export function LootMark({ size }: { size: number }) {
  return (
    <Svg height={size} viewBox="0 0 220 220" width={size}>
      <Circle
        cx={110}
        cy={110}
        fill={HEX.surface}
        r={92}
        stroke={HEX.gold}
        strokeWidth={4}
      />
      <Circle
        cx={110}
        cy={110}
        fill="none"
        r={80}
        stroke={HEX.moss}
        strokeWidth={2}
      />
      <Path
        d="m110 39 48 18v47c0 33-21 57-48 73-27-16-48-40-48-73V57z"
        fill={HEX.moss}
        stroke={HEX.gold}
        strokeLinejoin="round"
        strokeWidth={4}
      />
      <Polygon
        fill={HEX.blue}
        points="110,65 122,77 110,89 98,77"
        stroke={HEX.parchment}
        strokeWidth={2}
      />
      <Path
        d="m71 105 13-22h52l13 22v10H71z"
        fill={HEX.gold}
        stroke={HEX.surface}
        strokeLinejoin="round"
        strokeWidth={5}
      />
      <Rect
        fill={HEX.surface}
        height={47}
        rx={7}
        stroke={HEX.gold}
        strokeWidth={5}
        width={76}
        x={72}
        y={111}
      />
      <Path d="M74 134h72" stroke={HEX.gold} strokeWidth={4} />
      <Rect
        fill={HEX.arcane}
        height={23}
        rx={4}
        stroke={HEX.gold}
        strokeWidth={2}
        width={16}
        x={102}
        y={118}
      />
      <Circle cx={110} cy={128} fill={HEX.parchment} r={2.5} />
    </Svg>
  );
}
