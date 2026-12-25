import type { ReactNode } from 'react';
import { View } from 'react-native';
import { HEX } from '../../theme';
import { Txt } from '../Txt/Txt';
import { styles } from './SectionTitle.styles';

export function SectionTitle({
  index,
  title,
  action,
}: {
  index?: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.row}>
      {index ? <Txt color={HEX.acid} size={12}>{index}</Txt> : null}
      <Txt size={14} weight="bold" style={styles.title}>{title}</Txt>
      {action}
    </View>
  );
}
