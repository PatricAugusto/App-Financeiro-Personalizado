import Svg, { Rect } from 'react-native-svg';
import { HEX } from '../../theme';

const PIXELS = [
  [1, 1], [2, 1], [4, 1],
  [2, 2], [3, 2],
  [1, 3], [3, 3], [4, 3],
  [2, 4], [4, 4],
];

export function LootMark({ size }: { size: number }) {
  return (
    <Svg height={size} viewBox="0 0 60 60" width={size}>
      <Rect fill={HEX.acid} height={60} width={60} />
      {PIXELS.map(([column, row]) => (
        <Rect
          key={`${column}-${row}`}
          fill={HEX.void}
          height={8}
          width={8}
          x={2 + column * 8}
          y={2 + row * 8}
        />
      ))}
    </Svg>
  );
}
