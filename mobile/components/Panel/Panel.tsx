import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { SectionTitle } from '../SectionTitle/SectionTitle';
import { styles } from './Panel.styles';

export function Panel({
  index,
  title,
  action,
  children,
  style,
}: {
  index?: string;
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.panel, style]}>
      <View style={styles.cornerTop} />
      <View style={styles.cornerBottom} />
      {title ? <SectionTitle action={action} index={index} title={title} /> : null}
      {children}
    </View>
  );
}
