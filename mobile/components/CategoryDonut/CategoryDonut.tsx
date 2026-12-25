import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import type { CategoryExpense } from '../../financeDatabase';
import { formatFinancialValue } from '../../financeFormat';
import { HEX, resolveCategoryColor } from '../../theme';
import { CategoryIcon } from '../CategoryIcon/CategoryIcon';
import { Txt } from '../Txt/Txt';
import { styles } from './CategoryDonut.styles';

const SIZE = 200;
const THICKNESS = 26;
const RADIUS = (SIZE - THICKNESS) / 2;
const LENGTH = 2 * Math.PI * RADIUS;
const GAP = 2;
const MAX_SLICES = 6;

type Slice = {
  name: string;
  icon: string;
  color: string;
  cents: number;
};

// Acima de 6 categorias, as menores viram uma fatia só.
function toSlices(expenses: CategoryExpense[]): Slice[] {
  const slices = expenses.map((item) => ({
    name: item.category,
    icon: item.icon,
    color: resolveCategoryColor(item.color),
    cents: item.expenseCents,
  }));
  if (slices.length <= MAX_SLICES) {
    return slices;
  }
  const rest = slices.slice(MAX_SLICES - 1);
  return [
    ...slices.slice(0, MAX_SLICES - 1),
    {
      name: `Demais (${rest.length})`,
      icon: 'other',
      color: HEX.ash,
      cents: rest.reduce((sum, item) => sum + item.cents, 0),
    },
  ];
}

function formatShare(cents: number, total: number) {
  const share = (cents / total) * 100;
  return share < 1 ? '<1%' : `${Math.round(share)}%`;
}

export function CategoryDonut({
  expenses,
  showFinancialValues,
}: {
  expenses: CategoryExpense[];
  showFinancialValues: boolean;
}) {
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const slices = toSlices(expenses);
  const total = slices.reduce((sum, slice) => sum + slice.cents, 0);
  const selected = slices.find((slice) => slice.name === selectedName);

  return (
    <View style={styles.wrapper}>
      <View style={styles.chart}>
        <Svg height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE}>
          <G transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            {slices.map((slice, index) => {
              const before = slices
                .slice(0, index)
                .reduce((sum, item) => sum + item.cents, 0);
              const arc = (slice.cents / total) * LENGTH;
              const dash = slices.length > 1 ? Math.max(arc - GAP, 1) : LENGTH;

              return (
                <Circle
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  fill="none"
                  key={slice.name}
                  opacity={selected && selected !== slice ? 0.25 : 1}
                  r={RADIUS}
                  stroke={slice.color}
                  strokeDasharray={`${dash} ${LENGTH}`}
                  strokeDashoffset={-(before / total) * LENGTH}
                  strokeWidth={THICKNESS}
                />
              );
            })}
          </G>
        </Svg>
        <View pointerEvents="none" style={styles.center}>
          <Txt color={HEX.ash} numberOfLines={1} size={10}>
            {selected ? selected.name : 'Total'}
          </Txt>
          <Txt
            adjustsFontSizeToFit
            numberOfLines={1}
            size={17}
            style={styles.centerValue}
            weight="bold"
          >
            {formatFinancialValue(selected?.cents ?? total, showFinancialValues)}
          </Txt>
          {selected ? (
            <Txt color={HEX.ash} size={11}>{formatShare(selected.cents, total)}</Txt>
          ) : null}
        </View>
      </View>

      <View>
        {slices.map((slice) => {
          const value = formatFinancialValue(slice.cents, showFinancialValues);
          const share = formatShare(slice.cents, total);
          const active = slice === selected;

          return (
            <Pressable
              accessibilityLabel={`${slice.name}, ${value}, ${share}`}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              key={slice.name}
              onPress={() => setSelectedName(active ? null : slice.name)}
              style={[styles.row, active && styles.rowActive]}
            >
              <CategoryIcon color={slice.color} icon={slice.icon} size={16} />
              <Txt numberOfLines={1} size={12} weight="medium" style={styles.flex}>
                {slice.name}
              </Txt>
              <Txt color={HEX.ash} size={11}>{value}</Txt>
              <Txt size={12} weight="bold" style={styles.share}>{share}</Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
