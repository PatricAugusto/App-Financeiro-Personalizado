import { useState } from 'react';
import { Pressable, View } from 'react-native';
import type { CategoryBudget } from '../../financeDatabase';
import { formatFinancialValue, parseAmount } from '../../financeFormat';
import { HEX, resolveCategoryColor } from '../../theme';
import { Btn } from '../Btn/Btn';
import { CategoryIcon } from '../CategoryIcon/CategoryIcon';
import { Field } from '../Field/Field';
import { SegmentBar } from '../SegmentBar/SegmentBar';
import { Txt } from '../Txt/Txt';
import { styles } from './BudgetRow.styles';

export function BudgetRow({
  budget,
  showFinancialValues,
  month,
  onSave,
  onEnableNotifications,
  canRequestNotifications,
}: {
  budget: CategoryBudget;
  showFinancialValues: boolean;
  month: string;
  onSave: (
    categoryId: number,
    month: string,
    amountCents: number | null,
    repeatMonthly: boolean,
  ) => Promise<void>;
  onEnableNotifications: () => Promise<boolean>;
  canRequestNotifications: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState('');
  const [repeatMonthly, setRepeatMonthly] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const percentage = budget.amountCents
    ? Math.round((budget.spentCents / budget.amountCents) * 100)
    : null;
  const barColor = percentage !== null && percentage >= 100
    ? HEX.alert
    : percentage !== null && percentage >= 80
      ? HEX.warn
      : HEX.acid;
  const money = (cents: number) => formatFinancialValue(cents, showFinancialValues);

  function toggleEditor() {
    if (saving) {
      return;
    }
    if (!editing) {
      setError('');
      setAmount(
        budget.amountCents === null
          ? ''
          : (budget.amountCents / 100).toFixed(2).replace('.', ','),
      );
      setRepeatMonthly(!budget.hasMonthlyOverride);
    }
    setEditing(!editing);
  }

  async function saveBudget() {
    const trimmedAmount = amount.trim();
    const amountCents = trimmedAmount ? parseAmount(trimmedAmount) : null;
    if (trimmedAmount && amountCents === null) {
      setError('Informe um limite maior que zero ou deixe o campo vazio.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave(budget.categoryId, month, amountCents, repeatMonthly);
      setEditing(false);
      if (canRequestNotifications) {
        await onEnableNotifications();
      }
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível salvar o orçamento.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityHint="Define o limite mensal"
        accessibilityRole="button"
        accessibilityState={{ expanded: editing }}
        onPress={toggleEditor}
        style={styles.summary}
      >
        <View style={styles.line}>
          <CategoryIcon color={resolveCategoryColor(budget.color)} icon={budget.icon} size={18} />
          <Txt numberOfLines={1} size={12} weight="bold" style={styles.flex}>
            {budget.category}
          </Txt>
          {budget.amountCents === null ? (
            <Txt color={HEX.ash} size={16}>+</Txt>
          ) : (
            <Txt color={barColor} size={10} weight="medium">
              {money(budget.spentCents)} / {money(budget.amountCents)}
            </Txt>
          )}
        </View>
        {percentage !== null ? <SegmentBar color={barColor} percentage={percentage} /> : null}
      </Pressable>

      {editing ? (
        <View style={styles.editor}>
          <Field
            keyboardType="decimal-pad"
            onChangeText={setAmount}
            placeholder="Limite (vazio remove)"
            value={amount}
          />
          <Btn
            label={repeatMonthly ? 'Todo mês' : 'Só este mês'}
            onPress={() => setRepeatMonthly((current) => !current)}
            selected={repeatMonthly}
          />
          {error ? <Txt color={HEX.alert} size={11}>{error}</Txt> : null}
          <Btn
            disabled={saving}
            label={saving ? 'Salvando...' : 'Salvar limite'}
            onPress={() => void saveBudget()}
            variant="primary"
          />
        </View>
      ) : null}
    </View>
  );
}
