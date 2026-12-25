import { useCallback, useEffect, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  IBMPlexMono_400Regular,
  IBMPlexMono_600SemiBold,
  IBMPlexMono_700Bold,
  useFonts,
} from '@expo-google-fonts/ibm-plex-mono';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { TamaguiProvider } from 'tamagui';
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
import { Btn, Txt } from './components/ui';
import { HEX } from './theme';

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
        <View style={styles.screen}>
          <View style={styles.header}>
            <View style={styles.brand}>
              <LootMark size={38} />
              <View>
                <Txt size={20} weight="bold">LOOT_</Txt>
                <Txt color={HEX.ash} size={9}>ACESSO LV.{String(dashboard.summary.level).padStart(2, '0')}</Txt>
              </View>
            </View>
            <Btn
              accessibilityLabel={
                showFinancialValues ? 'Ocultar valores financeiros' : 'Mostrar valores financeiros'
              }
              label={showFinancialValues ? 'Ocultar' : 'Mostrar'}
              onPress={() => setShowFinancialValues((visible) => !visible)}
              style={styles.toggle}
            />
          </View>

          <View style={styles.tabs}>
            <PageTab
              label="Painel"
              selected={activePage === 'overview'}
              onPress={() => setActivePage('overview')}
            />
            <PageTab
              label="Análise"
              selected={activePage === 'dashboard'}
              onPress={() => setActivePage('dashboard')}
            />
            <PageTab
              label="Categorias"
              selected={activePage === 'categories'}
              onPress={() => setActivePage('categories')}
            />
          </View>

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
        </View>
      </SafeAreaView>
    </TamaguiProvider>
  );
}

function PageTab({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return <Btn label={label} onPress={onPress} selected={selected} style={styles.tab} />;
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    IBMPlexMono_400Regular,
    IBMPlexMono_600SemiBold,
    IBMPlexMono_700Bold,
  });

  // Sem as fontes o app ainda funciona com a fonte do sistema.
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: HEX.void,
  },
  screen: {
    flex: 1,
    backgroundColor: HEX.void,
  },
  header: {
    alignItems: 'center',
    borderBottomColor: HEX.line,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  brand: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  toggle: {
    minHeight: 36,
  },
  tabs: {
    borderBottomColor: HEX.line,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  tab: {
    flex: 1,
    minHeight: 38,
    paddingHorizontal: 4,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
});
