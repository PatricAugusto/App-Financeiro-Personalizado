import { Text, type TextProps } from 'react-native';
import { FONT, HEX } from '../../theme';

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
    <Text {...props} style={[{ color, fontSize: size, fontFamily: FONT[weight] }, style]}>
      {children}
    </Text>
  );
}
