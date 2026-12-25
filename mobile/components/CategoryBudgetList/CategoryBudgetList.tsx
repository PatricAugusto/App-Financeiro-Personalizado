import { useState } from 'react';
import { View } from 'react-native';
import type { CategoryBudget } from '../../financeDatabase';
import { HEX } from '../../theme';
import { BudgetRow } from '../BudgetRow/BudgetRow';
import { Btn } from '../Btn/Btn';
import { Icon } from '../Icon/Icon';
import { Panel } from '../Panel/Panel';
import { Txt } from '../Txt/Txt';
import { styles } from './CategoryBudgetList.styles';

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

  function enableNotifications() {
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
  }

  return (
    <Panel
      action={canRequestNotifications && !notificationsEnabled ? (
        <Btn
          accessibilityLabel="Ativar notificações de limite"
          icon={<Icon color={HEX.bone} name="bell" size={18} />}
          onPress={enableNotifications}
          style={styles.bell}
        />
      ) : null}
      index="/04"
      title="Limites"
    >
      <View style={styles.list}>
        {notice ? <Txt color={HEX.ash} size={11}>{notice}</Txt> : null}
        {budgets.map((budget) => (
          <BudgetRow
            key={budget.categoryId}
            budget={budget}
            canRequestNotifications={canRequestNotifications}
            month={month}
            onEnableNotifications={onEnableNotifications}
            onSave={onSave}
            showFinancialValues={showFinancialValues}
          />
        ))}
      </View>
    </Panel>
  );
}
