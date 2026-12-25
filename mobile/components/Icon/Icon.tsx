import Svg, { Path } from 'react-native-svg';

const PATHS = {
  panel: 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z',
  chart: 'M4 20h16M6 20v-8M12 20V4M18 20v-11',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  plus: 'M12 4v16M4 12h16',
  close: 'M5 5l14 14M19 5L5 19',
  eye: 'M2 12l5-6h10l5 6-5 6H7zM10 10h4v4h-4z',
  eyeOff: 'M2 12l5-6h10l5 6-5 6H7zM4 20L20 4',
  filter: 'M3 5h18l-7 8v7l-4-3v-4z',
  bell: 'M6 17V9l3-4h6l3 4v8zM4 17h16M10 20h4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7M14 10v7',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  backup: 'M4 14v6h16v-6M12 3v12M7 10l5 5 5-5',
  backspace: 'M9 5h12v14H9l-7-7zM11 9l6 6M17 9l-6 6',
};

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  color,
  size = 20,
}: {
  name: IconName;
  color: string;
  size?: number;
}) {
  return (
    <Svg height={size} viewBox="0 0 24 24" width={size}>
      <Path d={PATHS[name]} fill="none" stroke={color} strokeLinecap="square" strokeWidth={1.8} />
    </Svg>
  );
}
