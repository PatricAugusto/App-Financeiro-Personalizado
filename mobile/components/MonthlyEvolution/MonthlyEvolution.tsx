import { useState } from 'react';
import { Pressable, View } from 'react-native';
import type { MonthTotals } from '../../financeDatabase';
import { dateFromInputValue } from '../../financeDate';
import { formatFinancialValue } from '../../financeFormat';
import { HEX } from '../../theme';
import { Txt } from '../Txt/Txt';
import { BAR_AREA_HEIGHT, styles } from './MonthlyEvolution.styles';

const INCOME_COLOR = HEX.acid;
const EXPENSE_COLOR = '#B58CFF';

function monthName(month: string, format: 'short' | 'long') {
  return dateFromInputValue(`${month}-01`)
    .toLocaleDateString('pt-BR', { month: format })
    .replace('.', '');
}

export function MonthlyEvolution({
  history,
  showFinancialValues,
}: {
  history: MonthTotals[];
  showFinancialValues: boolean;
}) {
  const [pickedMonth, setPickedMonth] = useState<string | null>(null);
  const selected = history.find((item) => item.month === pickedMonth)
    ?? history[history.length - 1];
  const highest = Math.max(
    0,
    ...history.flatMap((item) => [item.incomeCents, item.expenseCents]),
  );

  if (!selected || highest === 0) {
    return <Txt color={HEX.ash} size={12}>Sem lançamentos nos últimos 6 meses</Txt>;
  }

  const barHeight = (cents: number) =>
    cents > 0 ? Math.max(2, Math.round((cents / highest) * BAR_AREA_HEIGHT)) : 0;

  return (
    <View style={styles.wrapper}>
      <View style={styles.legend}>
        {[
          { label: 'Entradas', color: INCOME_COLOR, cents: selected.incomeCents },
          { label: 'Saídas', color: EXPENSE_COLOR, cents: selected.expenseCents },
        ].map((series) => (
          <View key={series.label} style={styles.series}>
            <View style={styles.seriesName}>
              <View style={[styles.swatch, { backgroundColor: series.color }]} />
              <Txt color={HEX.ash} size={10}>{series.label}</Txt>
            </View>
            <Txt adjustsFontSizeToFit numberOfLines={1} size={14} weight="bold">
              {formatFinancialValue(series.cents, showFinancialValues)}
            </Txt>
          </View>
        ))}
      </View>

      <View style={styles.columns}>
        {history.map((item) => {
          const active = item.month === selected.month;

          return (
            <Pressable
              accessibilityLabel={`${monthName(item.month, 'long')}: entradas ${formatFinancialValue(item.incomeCents, showFinancialValues)}, saídas ${formatFinancialValue(item.expenseCents, showFinancialValues)}`}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              key={item.month}
              onPress={() => setPickedMonth(item.month)}
              style={[styles.column, active && styles.columnActive]}
            >
              <View style={styles.bars}>
                <View
                  style={[styles.bar, { backgroundColor: INCOME_COLOR, height: barHeight(item.incomeCents) }]}
                />
                <View
                  style={[styles.bar, { backgroundColor: EXPENSE_COLOR, height: barHeight(item.expenseCents) }]}
                />
              </View>
              <Txt
                color={active ? HEX.bone : HEX.ash}
                size={10}
                style={styles.month}
                weight={active ? 'bold' : 'regular'}
              >
                {monthName(item.month, 'short')}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
