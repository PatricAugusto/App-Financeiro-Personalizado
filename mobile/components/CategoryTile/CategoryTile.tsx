import { Pressable } from 'react-native';
import type { ReactNode } from 'react';
import { Txt } from '../Txt/Txt';
import { styles } from './CategoryTile.styles';

export function CategoryTile({
  label,
  icon,
  color,
  faded = false,
  onPress,
}: {
  label: string;
  icon: ReactNode;
  color: string;
  faded?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={faded ? `${label}, arquivada` : label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        { borderColor: color },
        faded && styles.faded,
        pressed && styles.pressed,
      ]}
    >
      {icon}
      <Txt numberOfLines={1} size={11} weight="medium">{label}</Txt>
    </Pressable>
  );
}
