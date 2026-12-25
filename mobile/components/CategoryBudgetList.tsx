import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { CategoryBudget } from '../financeDatabase';
import { formatFinancialValue, parseAmount } from '../financeFormat';
import { HEX, resolveCategoryColor } from '../theme';
import { CategoryIcon } from './CategoryIcon';
import { Btn, Field, Panel, SegmentBar, Txt } from './ui';

export function CategoryBudgetList({
  budgets,
  showFinancialValues,
  month,
  canRequestNotifications,
  notificationsEnabled,
  onSave,
  onEnableNotifications,
}: {
  budgets: CategoryBudget[];
  showFinancialValues: boolean;
  month: string;
  canRequestNotifications: boolean;
  notificationsEnabled: boolean;
  onSave: (
    categoryId: number,
    month: string,
    amountCents: number | null,
    repeatMonthly: boolean,
  ) => Promise<void>;
  onEnableNotifications: () => Promise<boolean>;
}) {
  const [notice, setNotice] = useState('');

  return (
    <Panel
      index="/02"
      title="Limites por categoria"
      hint="Defina um teto de gasto mensal para cada categoria."
    >
      <View style={styles.list}>
        {canRequestNotifications && !notificationsEnabled ? (
          <Btn
            label="Ativar notificações"
            onPress={() => {
              void onEnableNotifications()
                .then((enabled) => {
                  setNotice(enabled
                    ? 'Notificações ativadas.'
                    : 'Permissão negada. Os avisos continuarão visíveis no app.');
                })
                .catch((permissionError: unknown) => {
                  setNotice(
                    permissionError instanceof Error
                      ? permissionError.message
                      : 'Não foi possível ativar as notificações.',
                  );
                });
            }}
          />
        ) : null}
        {notice ? <Txt color={HEX.ash} size={11}>{notice}</Txt> : null}

        {budgets.map((budget) => (
          <BudgetRow
            key={budget.categoryId}
            budget={budget}
            showFinancialValues={showFinancialValues}
            month={month}
            onSave={onSave}
            onEnableNotifications={onEnableNotifications}
            canRequestNotifications={canRequestNotifications}
          />
        ))}
      </View>
    </Panel>
  );
}

function BudgetRow({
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
  const [amount, setAmount] = useState(
    budget.amountCents === null
      ? ''
      : (budget.amountCents / 100).toFixed(2).replace('.', ','),
  );
  const [repeatMonthly, setRepeatMonthly] = useState(!budget.hasMonthlyOverride);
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
  const categoryColor = resolveCategoryColor(budget.color);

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
      <View style={styles.header}>
        <CategoryIcon color={categoryColor} icon={budget.icon} size={18} />
        <Txt numberOfLines={1} size={12} weight="bold" style={styles.flex}>
          {budget.category}
        </Txt>
        <Txt color={HEX.ash} size={10} weight="medium">
          {budget.amountCents === null
            ? 'SEM LIMITE'
            : formatFinancialValue(budget.amountCents, showFinancialValues)}
        </Txt>
      </View>

      {budget.amountCents !== null ? (
        <>
          <SegmentBar color={barColor} percentage={percentage ?? 0} />
          <Txt color={barColor} size={11}>
            {percentage !== null && percentage >= 100
              ? `Limite atingido: ${formatFinancialValue(
                budget.spentCents,
                showFinancialValues,
              )} de ${formatFinancialValue(budget.amountCents, showFinancialValues)}`
              : percentage !== null && percentage >= 80
                ? `Atenção: ${percentage}% do limite já utilizado`
                : `${formatFinancialValue(budget.spentCents, showFinancialValues)} usados / ${formatFinancialValue(
                  Math.max(budget.amountCents - budget.spentCents, 0),
                  showFinancialValues,
                )} livres`}
          </Txt>
        </>
      ) : null}

      {editing ? (
        <View style={styles.editor}>
          <Field
            keyboardType="decimal-pad"
            onChangeText={setAmount}
            placeholder="Limite mensal (R$)"
            value={amount}
          />
          <Btn
            label={repeatMonthly ? 'Repetir todos os meses' : 'Somente neste mês'}
            onPress={() => setRepeatMonthly((current) => !current)}
            selected={repeatMonthly}
          />
          <Txt color={HEX.ash} size={10}>Deixe o valor vazio para remover o limite.</Txt>
          {error ? <Txt color={HEX.alert} size={11}>{error}</Txt> : null}
          <View style={styles.header}>
            <Btn
              disabled={saving}
              label="Cancelar"
              onPress={() => setEditing(false)}
              style={styles.flex}
            />
            <Btn
              disabled={saving}
              label={saving ? 'Salvando...' : 'Salvar limite'}
              onPress={() => void saveBudget()}
              style={styles.flex}
              variant="primary"
            />
          </View>
        </View>
      ) : (
        <Btn
          label={budget.amountCents === null ? 'Definir limite' : 'Editar limite'}
          onPress={() => {
            setError('');
            setAmount(
              budget.amountCents === null
                ? ''
                : (budget.amountCents / 100).toFixed(2).replace('.', ','),
            );
            setRepeatMonthly(!budget.hasMonthlyOverride);
            setEditing(true);
          }}
          style={styles.small}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 10,
  },
  row: {
    backgroundColor: HEX.void,
    borderColor: HEX.line,
    borderWidth: 1,
    gap: 10,
    padding: 12,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  editor: {
    gap: 8,
  },
  flex: {
    flex: 1,
  },
  small: {
    minHeight: 34,
  },
});
