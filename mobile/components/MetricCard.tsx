import { StyleSheet } from 'react-native';
import { formatFinancialValue } from '../financeFormat';
import { HEX } from '../theme';
import { Panel, Txt } from './ui';

export function MetricCard({
  label,
  value,
  showFinancialValues,
  color,
  symbol,
}: {
  label: string;
  value: number;
  showFinancialValues: boolean;
  color: string;
  symbol: string;
}) {
  return (
    <Panel style={styles.card}>
      <Txt color={HEX.ash} numberOfLines={1} size={10} weight="medium">
        {symbol} {label}
      </Txt>
      <Txt
        adjustsFontSizeToFit
        color={color}
        numberOfLines={1}
        size={17}
        weight="bold"
        style={styles.value}
      >
        {formatFinancialValue(value, showFinancialValues)}
      </Txt>
    </Panel>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 12,
  },
  value: {
    marginTop: 10,
  },
});
