import Svg, { Ellipse, Line, Rect } from 'react-native-svg';
import { HEX } from '../../theme';

const GLITCH = [
  [190, 14, 34, 9], [212, 30, 18, 5], [86, 62, 26, 7], [70, 72, 12, 12], [236, 66, 40, 4],
];

const BARCODE = [0, 4, 6, 11, 13, 14, 19, 22, 28, 30, 35, 37, 41, 46, 48];

export function HeroArt() {
  return (
    <Svg height={96} preserveAspectRatio="xMidYMid meet" viewBox="0 0 320 96" width="100%">
      {[46, 34, 20, 6].map((radius) => (
        <Ellipse key={radius} cx={160} cy={48} fill="none" rx={radius} ry={46} stroke={HEX.ash} strokeWidth={0.8} />
      ))}
      {[46, 32, 16].map((radius) => (
        <Ellipse key={radius} cx={160} cy={48} fill="none" rx={46} ry={radius} stroke={HEX.ash} strokeWidth={0.5} />
      ))}
      <Line stroke={HEX.line} x1={0} x2={320} y1={48} y2={48} />
      {GLITCH.map(([x, y, width, height]) => (
        <Rect key={`${x}-${y}`} fill={HEX.acid} height={height} width={width} x={x} y={y} />
      ))}
      {BARCODE.map((x, index) => (
        <Rect key={x} fill={HEX.bone} height={26} width={index % 3 === 0 ? 2.5 : 1} x={x} y={60} />
      ))}
      {[[24, 18], [296, 24], [278, 84]].map(([x, y]) => (
        <Rect key={x} fill="none" height={5} stroke={HEX.acid} width={5} x={x} y={y} />
      ))}
    </Svg>
  );
}
