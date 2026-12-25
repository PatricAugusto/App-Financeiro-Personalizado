import Svg, { Path } from 'react-native-svg';
import { resolveCategoryIcon, type CategoryIconName } from '../../theme';

const PATHS: Record<CategoryIconName, string> = {
  food: 'M4 11h16l-2 7H6zM8 11V4M12 11V6M16 11V4M9 21h6',
  transport: 'M5 4h14v13H5zM5 11h14M8 17v3M16 17v3M8.5 14h1M14.5 14h1',
  home: 'M3 21V9l9-6 9 6v12zM9 21v-7h6v7',
  leisure: 'M3 8h18v10h-5l-2-3h-4l-2 3H3zM7 11v3M5.5 12.5h3M16 12h1',
  work: 'M3 8h18v12H3zM9 8V4h6v4M3 13h18',
  other: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  cart: 'M2 4h3l3 11h11l2-8H6M9 19h1M17 19h1',
  health: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  bill: 'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM8 8h8M8 12h8',
  pet: 'M6 5l3 4h6l3-4v10l-6 6-6-6zM9 13h1M14 13h1',
  gift: 'M4 10h16v11H4zM3 7h18v3H3zM12 7v14M12 7L8 3M12 7l4-4',
  energy: 'M13 2L5 14h6l-1 8 9-13h-6z',
  travel: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18',
  coin: 'M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 8v8M9 10h6M9 14h6',
  tool: 'M14 4a5 5 0 00-4 7l-7 7 3 3 7-7a5 5 0 007-6l-4 3-3-3z',
  signal: 'M12 13v8M9 21h6M11 11h2v2h-2zM8 15a5 5 0 010-7M16 8a5 5 0 010 7M5 18a9 9 0 010-13M19 5a9 9 0 010 13',
};

export function CategoryIcon({
  icon,
  color,
  size = 20,
}: {
  icon: string | undefined;
  color: string;
  size?: number;
}) {
  return (
    <Svg height={size} viewBox="0 0 24 24" width={size}>
      <Path
        d={PATHS[resolveCategoryIcon(icon)]}
        fill="none"
        stroke={color}
        strokeLinecap="square"
        strokeWidth={1.7}
      />
    </Svg>
  );
}
