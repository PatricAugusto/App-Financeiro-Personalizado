import type { ReactNode } from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { HEX } from '../../theme';
import { Txt } from '../Txt/Txt';
import { styles } from './Btn.styles';

export function Btn({
  label,
  onPress,
  variant = 'outline',
  selected = false,
  disabled = false,
  arrow = false,
  icon,
  accessibilityLabel,
  style,
}: {
  label?: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'danger';
  selected?: boolean;
  disabled?: boolean;
  arrow?: boolean;
  icon?: ReactNode;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const filled = selected || variant === 'primary';
  const color = filled ? HEX.void : variant === 'danger' ? HEX.alert : HEX.bone;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        filled && styles.filled,
        variant === 'danger' && styles.danger,
        variant === 'danger' && selected && styles.dangerFilled,
        arrow && styles.withArrow,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon}
      {label ? (
        <Txt color={color} numberOfLines={1} size={11} weight="bold" style={styles.label}>
          {label}
        </Txt>
      ) : null}
      {arrow ? <Txt color={color} size={15} weight="bold">↗</Txt> : null}
    </Pressable>
  );
}
