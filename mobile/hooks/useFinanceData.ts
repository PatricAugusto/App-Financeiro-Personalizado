import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import {
  createTransaction,
  loadCategories,
  loadCategoryBudgets,
  loadDashboard,
  loadLastCategories,
  saveCategoryBudget,
  searchTransactions,
  updateTransaction,
} from '../financeDatabase';
import type {
  Category,
  CategoryBudget,
  Dashboard,
  LastCategories,
  Transaction,
  TransactionFilters,
} from '../financeDatabase';
import { monthKey, monthStart } from '../financeDate';
import {
  hasBudgetNotificationPermission,
  requestBudgetNotificationPermission,
} from '../notifications/budgetNotifications';
import { sendBudgetAlerts } from '../notifications/sendBudgetAlerts';

type FinanceViewData = {
  dashboard: Dashboard;
  categories: Category[];
  budgets: CategoryBudget[];
  transactions: Transaction[];
  lastCategories: LastCategories;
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
    history: [],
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
  const [dashboard, categories, budgets, lastCategories] = await Promise.all([
    loadDashboard(selectedMonth),
    loadCategories(true),
    loadCategoryBudgets(monthKey(selectedMonth)),
    loadLastCategories(),
  ]);
  const transactions = hasActiveFilters(filters)
    ? await searchTransactions(filters)
    : dashboard.transactions;

  return { dashboard, categories, budgets, transactions, lastCategories };
}

export function useFinanceData() {
  const [dashboard, setDashboard] = useState(EMPTY_DASHBOARD);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<CategoryBudget[]>([]);
  const [budgetsMonth, setBudgetsMonth] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [lastCategories, setLastCategories] = useState<LastCategories>({});
  const [selectedMonth, setSelectedMonth] = useState(() => monthStart(new Date()));
  const [activeFilters, setActiveFilters] = useState<TransactionFilters>({});
  const [dataLoading, setDataLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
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
        setLastCategories(view.lastCategories);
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
    setLastCategories(view.lastCategories);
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

  return {
    dashboard,
    categories,
    budgets,
    transactions,
    lastCategories,
    selectedMonth,
    activeFilters,
    dataLoading,
    initialLoading,
    filtering,
    error,
    setError,
    notificationsEnabled,
    notificationError,
    refreshData,
    saveTransaction,
    changeMonth,
    applyFilters,
    enableBudgetNotifications,
    persistBudget,
  };
}
