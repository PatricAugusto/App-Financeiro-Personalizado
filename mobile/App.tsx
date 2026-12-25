import { useCallback, useState } from 'react';
import { ScrollView, View } from 'react-native';
import {
  IBMPlexMono_400Regular,
  IBMPlexMono_600SemiBold,
  IBMPlexMono_700Bold,
  useFonts,
} from '@expo-google-fonts/ibm-plex-mono';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { TamaguiProvider } from 'tamagui';
import { styles } from './App.styles';
import { AppHeader } from './components/AppHeader/AppHeader';
import { BackupModal } from './components/BackupModal/BackupModal';
import { CategoryManager } from './components/CategoryManager/CategoryManager';
import { DeleteConfirmationModal } from './components/DeleteConfirmationModal/DeleteConfirmationModal';
import { FinanceDashboard } from './components/FinanceDashboard/FinanceDashboard';
import { FinanceOverview } from './components/FinanceOverview/FinanceOverview';
import { StartupScreen } from './components/StartupScreen/StartupScreen';
import { TabBar, type Page } from './components/TabBar/TabBar';
import { TransactionFormModal } from './components/TransactionFormModal/TransactionFormModal';
import { saveCategory, setCategoryArchived } from './financeDatabase';
import type { CategoryDraft, Transaction } from './financeDatabase';
import { useDeleteTransaction } from './hooks/useDeleteTransaction';
import { useFinanceData } from './hooks/useFinanceData';
import config from './tamagui.config';

function AppContent() {
  const data = useFinanceData();
  const { dashboard, error, setError, refreshData } = data;
  const deletion = useDeleteTransaction(refreshData, setError);
  const [activePage, setActivePage] = useState<Page>('overview');
  const [showFinancialValues, setShowFinancialValues] = useState(true);
  const [formVisible, setFormVisible] = useState(false);
  const [backupVisible, setBackupVisible] = useState(false);
  const [transactionToEdit, setTransactionToEdit] = useState<Transaction | null>(null);
  const [startupAnimationFinished, setStartupAnimationFinished] = useState(false);

  const finishStartupAnimation = useCallback(() => {
    setStartupAnimationFinished(true);
  }, []);

  function openTransactionForm(transaction: Transaction | null = null) {
    setError('');
    setTransactionToEdit(transaction);
    setFormVisible(true);
  }

  function closeTransactionForm() {
    setFormVisible(false);
    setTransactionToEdit(null);
  }

  if (data.initialLoading || !startupAnimationFinished) {
    return <StartupScreen onAnimationComplete={finishStartupAnimation} />;
  }

  return (
    <TamaguiProvider config={config} defaultTheme="dark">
      <StatusBar style="light" />
      <SafeAreaView style={styles.screen}>
        <AppHeader
          onOpenBackup={() => setBackupVisible(true)}
          onToggleValues={() => setShowFinancialValues((visible) => !visible)}
          showFinancialValues={showFinancialValues}
          summary={dashboard.summary}
        />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          style={styles.scroll}
        >
          {activePage === 'overview' ? (
            <FinanceOverview
              activeFilters={data.activeFilters}
              categories={data.categories}
              error={error}
              filtering={data.filtering}
              onApplyFilters={data.applyFilters}
              onDeleteTransaction={deletion.request}
              onEditTransaction={openTransactionForm}
              showFinancialValues={showFinancialValues}
              summary={dashboard.summary}
              transactions={data.transactions}
            />
          ) : activePage === 'dashboard' ? (
            <FinanceDashboard
              analytics={dashboard.analytics}
              budgets={data.budgets}
              error={error}
              loading={data.dataLoading}
              notificationError={data.notificationError}
              notificationsEnabled={data.notificationsEnabled}
              onEnableNotifications={data.enableBudgetNotifications}
              onMonthChange={data.changeMonth}
              onSaveBudget={data.persistBudget}
              selectedMonth={data.selectedMonth}
              showFinancialValues={showFinancialValues}
              summary={dashboard.summary}
            />
          ) : (
            <CategoryManager
              categories={data.categories}
              onRefresh={() => refreshData()}
              onSaveCategory={async (draft: CategoryDraft, id?: number) => {
                await saveCategory(draft, id);
              }}
              onSetArchived={async (category, archived) => {
                await setCategoryArchived(category.id, archived);
              }}
            />
          )}
        </ScrollView>

        <TabBar activePage={activePage} onAdd={() => openTransactionForm()} onChange={setActivePage} />

        {formVisible ? (
          <TransactionFormModal
            key={transactionToEdit?.id ?? 'new'}
            visible
            categories={data.categories}
            lastCategories={data.lastCategories}
            onClose={closeTransactionForm}
            onDelete={(transaction) => {
              closeTransactionForm();
              deletion.request(transaction);
            }}
            onSaved={() => {
              void refreshData().catch((refreshError: unknown) => {
                setError(
                  refreshError instanceof Error
                    ? `Lançamento salvo, mas os dados não puderam ser atualizados: ${refreshError.message}`
                    : 'Lançamento salvo, mas os dados não puderam ser atualizados.',
                );
              });
            }}
            onSubmit={data.saveTransaction}
            transaction={transactionToEdit}
          />
        ) : null}
        {backupVisible ? (
          <BackupModal
            onClose={() => setBackupVisible(false)}
            onImported={() => refreshData()}
          />
        ) : null}
        <DeleteConfirmationModal
          deleting={deletion.deleting}
          error={deletion.error}
          onCancel={deletion.cancel}
          onConfirm={() => void deletion.confirm()}
          transaction={deletion.transaction}
        />
      </SafeAreaView>
    </TamaguiProvider>
  );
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
