import { Pressable, View } from 'react-native';
import type { Transaction } from '../../financeDatabase';
import { formatFinancialValue } from '../../financeFormat';
import { HEX, resolveCategoryColor } from '../../theme';
import { CategoryIcon } from '../CategoryIcon/CategoryIcon';
import { SwipeRow } from '../SwipeRow/SwipeRow';
import { Txt } from '../Txt/Txt';
import { styles } from './TransactionRow.styles';

export function TransactionRow({
  onDelete,
  onEdit,
  transaction,
  showFinancialValues,
  categoryIcon,
  categoryColor,
}: {
  onDelete: () => void;
  onEdit: () => void;
  transaction: Transaction;
  showFinancialValues: boolean;
  categoryIcon?: string;
  categoryColor?: string;
}) {
  const isIncome = transaction.kind === 'income';
  const iconColor = categoryColor ? resolveCategoryColor(categoryColor) : HEX.ash;
  const value = formatFinancialValue(transaction.amountCents, showFinancialValues);

  return (
    <SwipeRow actionLabel={`Excluir ${transaction.title}`} onAction={onDelete}>
      <Pressable
        accessibilityHint="Abre o lançamento para editar ou excluir"
        accessibilityLabel={`${transaction.title}, ${transaction.title === transaction.category ? '' : `${transaction.category}, `}${isIncome ? 'receita' : 'despesa'} de ${value}`}
        accessibilityRole="button"
        onPress={onEdit}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <View style={[styles.icon, { borderColor: iconColor }]}>
          <CategoryIcon color={iconColor} icon={categoryIcon} size={18} />
        </View>
        <Txt numberOfLines={1} size={13} weight="medium" style={styles.title}>
          {transaction.title}
        </Txt>
        <Txt color={isIncome ? HEX.acid : HEX.bone} numberOfLines={1} size={13} weight="bold">
          {isIncome ? '+' : '−'} {value}
        </Txt>
      </Pressable>
    </SwipeRow>
  );
}
