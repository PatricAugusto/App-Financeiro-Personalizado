import { View } from 'react-native';
import type { Category, Transaction } from '../../financeDatabase';
import { dateInputValue } from '../../financeDate';
import { HEX } from '../../theme';
import { TransactionRow } from '../TransactionRow/TransactionRow';
import { Txt } from '../Txt/Txt';
import { styles } from './TransactionList.styles';

function dayLabel(date: Date) {
  const today = new Date();
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const key = dateInputValue(date);

  if (key === dateInputValue(today)) {
    return 'HOJE';
  }
  if (key === dateInputValue(yesterday)) {
    return 'ONTEM';
  }
  return date
    .toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
    })
    .toUpperCase();
}

// A lista já chega ordenada da mais recente para a mais antiga.
function groupByDay(transactions: Transaction[]) {
  const days: { key: string; label: string; items: Transaction[] }[] = [];

  for (const transaction of transactions) {
    const date = new Date(transaction.createdAt);
    const key = dateInputValue(date);
    const last = days[days.length - 1];
    if (last?.key === key) {
      last.items.push(transaction);
    } else {
      days.push({ key, label: dayLabel(date), items: [transaction] });
    }
  }

  return days;
}

export function TransactionList({
  transactions,
  categories,
  showFinancialValues,
  onEdit,
  onDelete,
}: {
  transactions: Transaction[];
  categories: Category[];
  showFinancialValues: boolean;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
}) {
  return (
    <View style={styles.list}>
      {groupByDay(transactions).map((day) => (
        <View key={day.key} style={styles.day}>
          <Txt color={HEX.ash} size={10} weight="bold">{day.label}</Txt>
          {day.items.map((transaction) => {
            const category = categories.find((item) => item.name === transaction.category);
            return (
              <TransactionRow
                key={transaction.id}
                categoryColor={category?.color}
                categoryIcon={category?.icon}
                onDelete={() => onDelete(transaction)}
                onEdit={() => onEdit(transaction)}
                showFinancialValues={showFinancialValues}
                transaction={transaction}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}
