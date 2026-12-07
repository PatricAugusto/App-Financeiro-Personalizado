import { useCallback, useEffect, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  Button,
  TamaguiProvider,
  Text,
  XStack,
  YStack,
} from 'tamagui';
import config from './tamagui.config';
import {
  claimBudgetAlert,
  createTransaction,
  deleteTransaction,
  loadCategories,
  loadCategoryBudgets,
  loadDashboard,
  releaseBudgetAlert,
  saveCategory,
  saveCategoryBudget,
  searchTransactions,
  setCategoryArchived,
  updateTransaction,
} from './financeDatabase';
import type {
  Category,
  CategoryBudget,
  CategoryDraft,
  Dashboard,
  Transaction,
  TransactionFilters,
} from './financeDatabase';
import { monthKey, monthStart } from './financeDate';
import { formatMoney } from './financeFormat';
import {
  hasBudgetNotificationPermission,
  requestBudgetNotificationPermission,
  sendBudgetNotification,
} from './notifications/budgetNotifications';
import { CategoryManager } from './components/CategoryManager';
import { DeleteConfirmationModal } from './components/DeleteConfirmationModal';
import { FinanceDashboard } from './components/FinanceDashboard';
import { FinanceOverview } from './components/FinanceOverview';
import { LootMark } from './components/LootMark';
import { StartupScreen } from './components/StartupScreen';
import { TransactionFormModal } from './components/TransactionFormModal';
import { COLORS, HEX } from './theme';

type Page = 'overview' | 'dashboard' | 'categories';

type FinanceViewData = {
  dashboard: Dashboard;
  categories: Category[];
  budgets: CategoryBudget[];
  transactions: Transaction[];
};

const EMPTY_DASHBOARD: Dashboard = {
  transactions: [],
  summary: {
    balanceCents: 0,
    incomeCents: 0,
    expenseCents: 0,
    xp: 0,
    level: 1,
    xpIntoLevel: 0,
    xpToNextLevel: 100,
    transactionCount: 0,
  },
  analytics: {
    categoryExpenses: [],
    previousMonthExpenseCents: 0,
  },
};

function hasActiveFilters(filters: TransactionFilters) {
  return Boolean(
    filters.search?.trim() ||
    filters.category ||
    (filters.kind && filters.kind !== 'all') ||
    filters.fromDate ||
    filters.toDate ||
    filters.minAmountCents !== null && filters.minAmountCents !== undefined ||
    filters.maxAmountCents !== null && filters.maxAmountCents !== undefined,
  );
}

async function loadFinanceView(
  selectedMonth: Date,
  filters: TransactionFilters,
): Promise<FinanceViewData> {
  const [dashboard, categories, budgets] = await Promise.all([
    loadDashboard(selectedMonth),
    loadCategories(true),
    loadCategoryBudgets(monthKey(selectedMonth)),
  ]);
  const transactions = hasActiveFilters(filters)
    ? await searchTransactions(filters)
    : dashboard.transactions;

  return { dashboard, categories, budgets, transactions };
}

async function sendBudgetAlerts(budgets: CategoryBudget[], month: string) {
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

function AppContent() {
  const [dashboard, setDashboard] = useState(EMPTY_DASHBOARD);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<CategoryBudget[]>([]);
  const [budgetsMonth, setBudgetsMonth] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(() => monthStart(new Date()));
  const [activeFilters, setActiveFilters] = useState<TransactionFilters>({});
  const [activePage, setActivePage] = useState<Page>('overview');
  const [showFinancialValues, setShowFinancialValues] = useState(true);
  const [formVisible, setFormVisible] = useState(false);
  const [transactionToEdit, setTransactionToEdit] = useState<Transaction | null>(null);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [initialLoading, setInitialLoading] = useState(true);
  const [startupAnimationFinished, setStartupAnimationFinished] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [filtering, setFiltering] = useState(false);
  const [error, setError] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [notificationError, setNotificationError] = useState('');

  useEffect(() => {
    let active = true;
    loadFinanceView(selectedMonth, activeFilters)
      .then((view) => {
        if (!active) {
          return;
        }
        setDashboard(view.dashboard);
        setCategories(view.categories);
        setBudgets(view.budgets);
        setBudgetsMonth(monthKey(selectedMonth));
        setTransactions(view.transactions);
        setError('');
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Não foi possível carregar os dados financeiros.',
          );
        }
      })
      .finally(() => {
        if (active) {
          setInitialLoading(false);
          setDataLoading(false);
          setFiltering(false);
        }
      });

    return () => {
      active = false;
    };
  }, [activeFilters, selectedMonth]);

  useEffect(() => {
    if (Platform.OS === 'web') {
      return;
    }

    let active = true;
    hasBudgetNotificationPermission()
      .then((enabled) => {
        if (active) {
          setNotificationsEnabled(enabled);
        }
      })
      .catch((permissionError: unknown) => {
        if (active) {
          setNotificationError(
            permissionError instanceof Error
              ? permissionError.message
              : 'Não foi possível verificar a permissão de notificações.',
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (
      !notificationsEnabled ||
      Platform.OS === 'web' ||
      budgetsMonth !== monthKey(selectedMonth)
    ) {
      return;
    }

    sendBudgetAlerts(budgets, monthKey(selectedMonth)).then(() => {
      setNotificationError('');
    }).catch((alertError: unknown) => {
      setNotificationError(
        alertError instanceof Error
          ? alertError.message
          : 'Não foi possível enviar os alertas de orçamento.',
      );
    });
  }, [budgets, budgetsMonth, notificationsEnabled, selectedMonth]);

  async function refreshData(
    month = selectedMonth,
    filters = activeFilters,
  ): Promise<void> {
    const view = await loadFinanceView(month, filters);
    setDashboard(view.dashboard);
    setCategories(view.categories);
    setBudgets(view.budgets);
    setBudgetsMonth(monthKey(month));
    setTransactions(view.transactions);
  }

  function openTransactionForm(transaction: Transaction | null = null) {
    setError('');
    setTransactionToEdit(transaction);
    setFormVisible(true);
  }

  function closeTransactionForm() {
    setFormVisible(false);
    setTransactionToEdit(null);
  }

  async function saveTransaction(
    input: Parameters<typeof createTransaction>[0],
    id?: number,
  ) {
    if (id === undefined) {
      await createTransaction(input);
      return;
    }
    await updateTransaction(id, input);
  }

  async function confirmDelete() {
    if (!transactionToDelete) {
      return;
    }

    setDeleting(true);
    setDeleteError('');
    try {
      await deleteTransaction(transactionToDelete.id);
    } catch (deleteFailure: unknown) {
      setDeleteError(
        deleteFailure instanceof Error
          ? deleteFailure.message
          : 'Não foi possível excluir o lançamento.',
      );
      setDeleting(false);
      return;
    }

    setTransactionToDelete(null);
    try {
      await refreshData();
    } catch (refreshError: unknown) {
      setError(
        refreshError instanceof Error
          ? `Lançamento excluído, mas os dados não puderam ser atualizados: ${refreshError.message}`
          : 'Lançamento excluído, mas os dados não puderam ser atualizados.',
      );
    } finally {
      setDeleting(false);
    }
  }

  function changeMonth(offset: number) {
    const nextMonth = new Date(
      selectedMonth.getFullYear(),
      selectedMonth.getMonth() + offset,
      1,
    );
    if (nextMonth > monthStart(new Date())) {
      return;
    }
    setDataLoading(true);
    setSelectedMonth(nextMonth);
  }

  function applyFilters(filters: TransactionFilters) {
    setFiltering(true);
    setActiveFilters(filters);
  }

  async function enableBudgetNotifications(): Promise<boolean> {
    if (Platform.OS === 'web') {
      setNotificationError('Notificações locais não estão disponíveis nesta plataforma.');
      return false;
    }

    try {
      const enabled = await requestBudgetNotificationPermission();
      setNotificationsEnabled(enabled);
      if (!enabled) {
        setNotificationError('Permissão negada. Os avisos continuarão visíveis no app.');
        return false;
      }

      const currentBudgets = await loadCategoryBudgets(monthKey(selectedMonth));
      setBudgets(currentBudgets);
      setBudgetsMonth(monthKey(selectedMonth));
      setNotificationError('');
      return true;
    } catch (permissionError: unknown) {
      setNotificationError(
        permissionError instanceof Error
          ? permissionError.message
          : 'Não foi possível ativar as notificações.',
      );
      throw permissionError;
    }
  }

  async function persistBudget(
    categoryId: number,
    month: string,
    amountCents: number | null,
    repeatMonthly: boolean,
  ) {
    await saveCategoryBudget(categoryId, month, amountCents, repeatMonthly);
    try {
      await refreshData(selectedMonth, activeFilters);
    } catch (refreshError: unknown) {
      setError(
        refreshError instanceof Error
          ? `Orçamento salvo, mas os dados não puderam ser atualizados: ${refreshError.message}`
          : 'Orçamento salvo, mas os dados não puderam ser atualizados.',
      );
    }
  }

  const finishStartupAnimation = useCallback(() => {
    setStartupAnimationFinished(true);
  }, []);

  if (initialLoading || !startupAnimationFinished) {
    return <StartupScreen onAnimationComplete={finishStartupAnimation} />;
  }

  return (
    <TamaguiProvider config={config} defaultTheme="dark">
      <StatusBar style="light" />
      <SafeAreaView style={styles.safeArea}>
        <YStack backgroundColor={COLORS.background} flex={1}>
          <XStack
            items="center"
            justify="space-between"
            px={20}
            py={14}
            style={{ flexDirection: 'row' }}
          >
            <XStack items="center" gap={8} style={{ flexDirection: 'row' }}>
              <LootMark size={40} />
              <YStack gap={2}>
                <Text color={COLORS.white} fontSize={27} fontWeight="900" letterSpacing={-1.5}>
                  LOOT<Text color={COLORS.gold}> ✦</Text>
                </Text>
                <Text color={COLORS.muted} fontSize={9} fontWeight="800" letterSpacing={1.4}>
                  SUA JORNADA FINANCEIRA
                </Text>
              </YStack>
            </XStack>
            <XStack items="center" gap={12} style={{ flexDirection: 'row' }}>
              <Text color={COLORS.lime} fontSize={11} fontWeight="900">
                NÍVEL {dashboard.summary.level}
              </Text>
              <Button
                accessibilityLabel={
                  showFinancialValues ? 'Ocultar valores financeiros' : 'Mostrar valores financeiros'
                }
                backgroundColor={COLORS.surface}
                color={COLORS.white}
                fontSize={10}
                fontWeight="900"
                h={36}
                onPress={() => setShowFinancialValues((visible) => !visible)}
                px={10}
                rounded={10}
              >
                {showFinancialValues ? 'OCULTAR' : 'MOSTRAR'}
              </Button>
            </XStack>
          </XStack>

          <XStack gap={6} px={16} pb={12} style={{ flexDirection: 'row' }}>
            <PageButton
              label="JORNADA"
              selected={activePage === 'overview'}
              onPress={() => setActivePage('overview')}
            />
            <PageButton
              label="CRÔNICAS"
              selected={activePage === 'dashboard'}
              onPress={() => setActivePage('dashboard')}
            />
            <PageButton
              label="CATEGORIAS"
              selected={activePage === 'categories'}
              onPress={() => setActivePage('categories')}
            />
          </XStack>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {activePage === 'overview' ? (
              <FinanceOverview
                summary={dashboard.summary}
                showFinancialValues={showFinancialValues}
                transactions={transactions}
                categories={categories}
                activeFilters={activeFilters}
                filtering={filtering}
                error={error}
                onAddTransaction={() => openTransactionForm()}
                onDeleteTransaction={(transaction) => {
                  setDeleteError('');
                  setTransactionToDelete(transaction);
                }}
                onEditTransaction={openTransactionForm}
                onApplyFilters={applyFilters}
              />
            ) : activePage === 'dashboard' ? (
              <FinanceDashboard
                analytics={dashboard.analytics}
                summary={dashboard.summary}
                showFinancialValues={showFinancialValues}
                budgets={budgets}
                selectedMonth={selectedMonth}
                error={error}
                notificationError={notificationError}
                loading={dataLoading}
                notificationsEnabled={notificationsEnabled}
                onAddTransaction={() => openTransactionForm()}
                onMonthChange={changeMonth}
                onSaveBudget={persistBudget}
                onEnableNotifications={enableBudgetNotifications}
              />
            ) : (
              <CategoryManager
                categories={categories}
                onSaveCategory={async (draft: CategoryDraft, id?: number) => {
                  await saveCategory(draft, id);
                }}
                onSetArchived={async (category, archived) => {
                  await setCategoryArchived(category.id, archived);
                }}
                onRefresh={() => refreshData()}
              />
            )}
          </ScrollView>

          {formVisible ? (
            <TransactionFormModal
              key={transactionToEdit?.id ?? 'new'}
              visible
              categories={categories}
              transaction={transactionToEdit}
              onClose={closeTransactionForm}
              onSubmit={saveTransaction}
              onSaved={() => {
                void refreshData().catch((refreshError: unknown) => {
                  setError(
                    refreshError instanceof Error
                      ? `Lançamento salvo, mas os dados não puderam ser atualizados: ${refreshError.message}`
                      : 'Lançamento salvo, mas os dados não puderam ser atualizados.',
                  );
                });
              }}
            />
          ) : null}
          <DeleteConfirmationModal
            transaction={transactionToDelete}
            deleting={deleting}
            error={deleteError}
            onCancel={() => {
              if (!deleting) {
                setTransactionToDelete(null);
              }
            }}
            onConfirm={() => void confirmDelete()}
          />
        </YStack>
      </SafeAreaView>
    </TamaguiProvider>
  );
}

function PageButton({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Button
      backgroundColor={selected ? COLORS.lime : COLORS.surface}
      color={selected ? COLORS.background : COLORS.muted}
      flex={1}
      fontSize={10}
      fontWeight="900"
      h={40}
      onPress={onPress}
      px={5}
      rounded={12}
    >
      {label}
    </Button>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: HEX.background,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 32,
  },
});
