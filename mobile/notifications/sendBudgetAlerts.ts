import { claimBudgetAlert, releaseBudgetAlert } from '../financeDatabase';
import type { CategoryBudget } from '../financeDatabase';
import { monthKey } from '../financeDate';
import { formatMoney } from '../financeFormat';
import { sendBudgetNotification } from './budgetNotifications';

export async function sendBudgetAlerts(budgets: CategoryBudget[], month: string) {
  if (month !== monthKey(new Date())) {
    return;
  }

  for (const budget of budgets) {
    if (!budget.amountCents || budget.amountCents <= 0) {
      continue;
    }

    const usagePercent = (budget.spentCents / budget.amountCents) * 100;
    for (const threshold of [80, 100] as const) {
      if (usagePercent < threshold) {
        continue;
      }

      const claimed = await claimBudgetAlert(budget.categoryId, month, threshold);
      if (!claimed) {
        continue;
      }

      try {
        await sendBudgetNotification(
          threshold === 100 ? 'Limite de orçamento atingido' : 'Atenção ao seu orçamento',
          `${budget.category}: ${formatMoney(budget.spentCents)} de ${formatMoney(
            budget.amountCents,
          )} (${Math.floor(usagePercent)}%).`,
        );
      } catch (notificationError) {
        await releaseBudgetAlert(budget.categoryId, month, threshold);
        throw notificationError;
      }
    }
  }
}
