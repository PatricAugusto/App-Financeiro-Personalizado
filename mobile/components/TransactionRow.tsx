import { StyleSheet, View } from 'react-native';
import type { Transaction } from '../financeDatabase';
import { formatFinancialValue } from '../financeFormat';
import { HEX, resolveCategoryColor } from '../theme';
import { CategoryIcon } from './CategoryIcon';
import { Btn, Txt } from './ui';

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
  const date = new Date(transaction.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });

  return (
    <View style={styles.row}>
      <View style={styles.main}>
        <View style={[styles.icon, { borderColor: iconColor }]}>
          <CategoryIcon color={iconColor} icon={categoryIcon} />
        </View>
        <View style={styles.text}>
          <Txt numberOfLines={1} size={13} weight="medium">{transaction.title}</Txt>
          <Txt color={HEX.ash} numberOfLines={1} size={10}>
            {transaction.category} / {date}
          </Txt>
        </View>
        <Txt color={isIncome ? HEX.acid : HEX.bone} numberOfLines={1} size={13} weight="bold">
          {isIncome ? '+' : '−'} {formatFinancialValue(transaction.amountCents, showFinancialValues)}
        </Txt>
      </View>
      <View style={styles.actions}>
        <Btn label="Editar" onPress={onEdit} style={styles.action} />
        <Btn label="Excluir" onPress={onDelete} style={styles.action} variant="danger" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: HEX.panel,
    borderColor: HEX.line,
    borderWidth: 1,
    gap: 10,
    padding: 12,
  },
  main: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  icon: {
    alignItems: 'center',
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  text: {
    flex: 1,
    gap: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'flex-end',
  },
  action: {
    minHeight: 34,
    width: 90,
  },
});
