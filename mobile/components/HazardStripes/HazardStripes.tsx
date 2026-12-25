import Svg, { Path, Rect } from 'react-native-svg';
import { HEX } from '../../theme';

export function HazardStripes({ height = 18 }: { height?: number }) {
  return (
    <Svg height={height} width="100%">
      <Rect fill={HEX.void} height={height} width="100%" />
      {Array.from({ length: 40 }, (_, index) => {
        const x = index * 28 - height;
        return (
          <Path
            key={index}
            d={`M${x} ${height}L${x + height} 0h14l${-height} ${height}z`}
            fill={HEX.acid}
          />
        );
      })}
    </Svg>
  );
}
