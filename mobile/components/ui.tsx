import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { FONT, HEX } from '../theme';

export function Txt({
  children,
  color = HEX.bone,
  size = 13,
  weight = 'regular',
  style,
  ...props
}: TextProps & {
  color?: string;
  size?: number;
  weight?: keyof typeof FONT;
}) {
  return (
    <Text
      {...props}
      style={[{ color, fontSize: size, fontFamily: FONT[weight] }, style]}
    >
      {children}
    </Text>
  );
}

type ButtonVariant = 'primary' | 'outline' | 'danger';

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
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  selected?: boolean;
  disabled?: boolean;
  arrow?: boolean;
  icon?: ReactNode;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const filled = selected || variant === 'primary';
  const color = filled
    ? HEX.void
    : variant === 'danger'
      ? HEX.alert
      : HEX.bone;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        filled && styles.buttonFilled,
        variant === 'danger' && { borderColor: HEX.alert },
        variant === 'danger' && selected && { backgroundColor: HEX.alert },
        arrow && styles.buttonArrow,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon}
      <Txt color={color} numberOfLines={1} size={11} weight="bold" style={styles.upper}>
        {label}
      </Txt>
      {arrow ? <Txt color={color} size={15} weight="bold">↗</Txt> : null}
    </Pressable>
  );
}

export function Panel({
  index,
  title,
  hint,
  children,
  style,
}: {
  index?: string;
  title?: string;
  hint?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.panel, style]}>
      <View style={styles.cornerTop} />
      <View style={styles.cornerBottom} />
      {title ? (
        <SectionTitle index={index} title={title} hint={hint} />
      ) : null}
      {children}
    </View>
  );
}

export function SectionTitle({
  index,
  title,
  hint,
}: {
  index?: string;
  title: string;
  hint?: string;
}) {
  return (
    <View style={styles.sectionTitle}>
      <View style={styles.row}>
        {index ? <Txt color={HEX.acid} size={12}>{index}</Txt> : null}
        <Txt size={14} weight="bold" style={[styles.upper, styles.flex]}>{title}</Txt>
      </View>
      {hint ? <Txt color={HEX.ash} size={11}>{hint}</Txt> : null}
    </View>
  );
}

export function Field(props: TextInputProps) {
  return (
    <TextInput
      cursorColor={HEX.acid}
      placeholderTextColor={HEX.ash}
      selectionColor={HEX.acid}
      {...props}
      style={[styles.field, props.style]}
    />
  );
}

export function FieldLabel({ children }: { children: string }) {
  return (
    <Txt color={HEX.ash} size={10} weight="medium" style={styles.upper}>{children}</Txt>
  );
}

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
      style={styles.segments}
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

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderColor: HEX.line,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 12,
  },
  buttonFilled: {
    backgroundColor: HEX.acid,
    borderColor: HEX.acid,
  },
  buttonArrow: {
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  pressed: {
    opacity: 0.65,
  },
  disabled: {
    opacity: 0.35,
  },
  upper: {
    textTransform: 'uppercase',
  },
  flex: {
    flex: 1,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  panel: {
    backgroundColor: HEX.panel,
    borderColor: HEX.line,
    borderWidth: 1,
    padding: 16,
  },
  cornerTop: {
    borderColor: HEX.acid,
    borderLeftWidth: 2,
    borderTopWidth: 2,
    height: 9,
    left: -1,
    position: 'absolute',
    top: -1,
    width: 9,
  },
  cornerBottom: {
    borderBottomWidth: 2,
    borderColor: HEX.acid,
    borderRightWidth: 2,
    bottom: -1,
    height: 9,
    position: 'absolute',
    right: -1,
    width: 9,
  },
  sectionTitle: {
    gap: 6,
    marginBottom: 14,
  },
  field: {
    backgroundColor: HEX.void,
    borderColor: HEX.line,
    borderWidth: 1,
    color: HEX.bone,
    fontFamily: FONT.regular,
    fontSize: 13,
    minHeight: 44,
    paddingHorizontal: 12,
  },
  segments: {
    flexDirection: 'row',
    gap: 2,
    height: 9,
  },
  segment: {
    flex: 1,
  },
});
