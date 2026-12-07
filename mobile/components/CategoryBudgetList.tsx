import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Input, Text, XStack, YStack } from 'tamagui';
import type { CategoryBudget } from '../financeDatabase';
import { formatFinancialValue, parseAmount } from '../financeFormat';
import { COLORS, HEX } from '../theme';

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
    <Card
      backgroundColor={COLORS.surface}
      borderColor={COLORS.line}
      borderWidth={1}
      p={16}
      rounded={20}
    >
      <YStack gap={14}>
        <YStack gap={4}>
          <Text color={COLORS.white} fontSize={15} fontWeight="900">
            COFRES POR CATEGORIA
          </Text>
          <Text color={COLORS.muted} fontSize={11}>
            Defina limites de ouro mensais para cada categoria.
          </Text>
        </YStack>

        {canRequestNotifications && !notificationsEnabled ? (
          <Button
            backgroundColor={COLORS.field}
            color={COLORS.blue}
            fontSize={11}
            fontWeight="900"
            h={40}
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
            rounded={11}
          >
            ATIVAR NOTIFICAÇÕES
          </Button>
        ) : null}
        {notice ? <Text color={COLORS.muted} fontSize={11}>{notice}</Text> : null}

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
      </YStack>
    </Card>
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
    ? HEX.pink
    : percentage !== null && percentage >= 80
      ? HEX.orange
      : HEX.blue;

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
    <YStack
      backgroundColor={COLORS.background}
      borderColor={COLORS.line}
      borderWidth={1}
      gap={10}
      p={12}
      rounded={14}
    >
      <XStack items="center" gap={9} style={{ flexDirection: 'row' }}>
        <Text
          fontSize={18}
          p={7}
          rounded={10}
          style={{
            backgroundColor: `${budget.color}25`,
            color: budget.color,
          }}
        >
          {budget.icon}
        </Text>
        <Text color={COLORS.white} flex={1} fontSize={13} fontWeight="900" numberOfLines={1}>
          {budget.category}
        </Text>
        <Text color={COLORS.muted} fontSize={10} fontWeight="800">
          {budget.amountCents === null
            ? 'SEM LIMITE'
            : formatFinancialValue(budget.amountCents, showFinancialValues)}
        </Text>
      </XStack>

      {budget.amountCents !== null ? (
        <>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${Math.min(percentage ?? 0, 100)}%`, backgroundColor: barColor },
              ]}
            />
          </View>
          <Text color={barColor} fontSize={11} fontWeight="800">
            {percentage !== null && percentage >= 100
              ? `Limite atingido: ${formatFinancialValue(
                budget.spentCents,
                showFinancialValues,
              )} de ${formatFinancialValue(budget.amountCents, showFinancialValues)}`
              : percentage !== null && percentage >= 80
                ? `Atenção: ${percentage}% do limite já utilizado`
                : `${formatFinancialValue(budget.spentCents, showFinancialValues)} utilizados · ${formatFinancialValue(
                  Math.max(budget.amountCents - budget.spentCents, 0),
                  showFinancialValues,
                )} restantes`}
          </Text>
        </>
      ) : (
        <Text color={COLORS.muted} fontSize={11}>
          Adicione um limite para acompanhar este grupo de despesas.
        </Text>
      )}

      {editing ? (
        <YStack gap={8}>
          <Input
            backgroundColor={COLORS.field}
            borderColor={COLORS.fieldBorder}
            color={COLORS.white}
            keyboardType="decimal-pad"
            onChangeText={setAmount}
            placeholder="Limite mensal (R$)"
            value={amount}
          />
          <Button
            backgroundColor={repeatMonthly ? COLORS.lime : COLORS.field}
            color={repeatMonthly ? COLORS.background : COLORS.white}
            fontSize={10}
            fontWeight="900"
            h={38}
            onPress={() => setRepeatMonthly((current) => !current)}
            rounded={10}
          >
            {repeatMonthly ? 'REPETIR TODOS OS MESES' : 'SOMENTE NESTE MÊS'}
          </Button>
          <Text color={COLORS.muted} fontSize={10}>
            Deixe o valor vazio para remover o limite.
          </Text>
          {error ? <Text color={COLORS.pink} fontSize={11}>{error}</Text> : null}
          <XStack gap={8} style={{ flexDirection: 'row' }}>
            <Button
              backgroundColor={COLORS.line}
              color={COLORS.white}
              disabled={saving}
              flex={1}
              h={38}
              onPress={() => setEditing(false)}
              rounded={10}
            >
              CANCELAR
            </Button>
            <Button
              backgroundColor={COLORS.orange}
              color={COLORS.white}
              disabled={saving}
              flex={1}
              fontWeight="900"
              h={38}
              onPress={() => void saveBudget()}
              rounded={10}
            >
              {saving ? 'SALVANDO...' : 'SALVAR LIMITE'}
            </Button>
          </XStack>
        </YStack>
      ) : (
        <Button
          backgroundColor={COLORS.field}
          color={COLORS.white}
          fontSize={10}
          fontWeight="900"
          h={36}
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
          rounded={10}
        >
          {budget.amountCents === null ? 'DEFINIR LIMITE' : 'EDITAR LIMITE'}
        </Button>
      )}
    </YStack>
  );
}

const styles = {
  track: {
    height: 8,
    borderRadius: 99,
    backgroundColor: HEX.moss,
    overflow: 'hidden' as const,
  },
  fill: {
    height: '100%',
    borderRadius: 99,
  },
};
