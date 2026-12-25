import { View } from 'react-native';
import { HEX } from '../../theme';
import { styles } from './SegmentBar.styles';

const SEGMENTS = 32;

export function SegmentBar({
  percentage,
  color = HEX.acid,
}: {
  percentage: number;
  color?: string;
}) {
  const clamped = Math.max(0, Math.min(percentage, 100));
  const filled = clamped > 0 ? Math.max(1, Math.round((clamped / 100) * SEGMENTS)) : 0;

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped) }}
      style={styles.bar}
    >
      {Array.from({ length: SEGMENTS }, (_, index) => (
        <View
          key={index}
          style={[styles.segment, { backgroundColor: index < filled ? color : HEX.line }]}
        />
      ))}
    </View>
  );
}
