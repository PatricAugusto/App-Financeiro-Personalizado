import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Button, Text, TamaguiProvider, XStack, YStack } from 'tamagui';
import { DeleteConfirmationModal } from './components/DeleteConfirmationModal';
import { FinanceDashboard } from './components/FinanceDashboard';
import { FinanceOverview } from './components/FinanceOverview';
import { StartupScreen } from './components/StartupScreen';
import { TransactionFormModal } from './components/TransactionFormModal';
import {
  createTransaction,
  deleteTransaction,
  loadDashboard,
  type Analytics,
  type Dashboard,
  type Summary,
  type Transaction,
} from './financeDatabase';
import tamaguiConfig from './tamagui.config';
import { COLORS, HEX } from './theme';

const emptySummary: Summary = {
  balanceCents: 0,
  incomeCents: 0,
  expenseCents: 0,
  xp: 0,
  level: 1,
  xpIntoLevel: 0,
  xpToNextLevel: 100,
  transactionCount: 0,
};

const emptyDashboard: Dashboard = {
  transactions: [],
  summary: emptySummary,
  analytics: {
    categoryExpenses: [],
    previousMonthExpenseCents: 0,
  } satisfies Analytics,
};

function AppContent() {
  const [dashboard, setDashboard] = useState(emptyDashboard);
  const [activePage, setActivePage] = useState<'home' | 'dashboard'>('home');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formVisible, setFormVisible] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    loadDashboard()
      .then((loadedDashboard) => {
        if (active) {
          setDashboard(loadedDashboard);
        }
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
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function refreshDashboard() {
    setDashboard(await loadDashboard());
  }

  async function confirmDeleteTransaction() {
    if (!transactionToDelete || deleting) {
      return;
    }

    const selectedTransaction = transactionToDelete;
    let deleted = false;
    setDeleting(true);
    setDeleteError('');

    try {
      await deleteTransaction(selectedTransaction.id);
      deleted = true;
      setTransactionToDelete(null);
      setDashboard((current) => ({
        ...current,
        transactions: current.transactions.filter(
          (transaction) => transaction.id !== selectedTransaction.id,
        ),
      }));
      await refreshDashboard();
    } catch (deleteFailure) {
      const message = deleteFailure instanceof Error
        ? deleteFailure.message
        : 'Não foi possível atualizar os dados financeiros.';

      if (deleted) {
        setError(`Lançamento excluído, mas o resumo não pôde ser atualizado: ${message}`);
      } else {
        setDeleteError(message);
      }
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="light" />
        <StartupScreen />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.page}
        showsVerticalScrollIndicator={false}
      >
        <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
          <YStack gap={0}>
            <Text color={COLORS.lime} fontSize={12} fontWeight="900" letterSpacing={2}>
              FINANÇAS PESSOAIS
            </Text>
            <Text color={COLORS.white} fontSize={26} fontWeight="900" letterSpacing={-1.5}>
              KANE<Text color={COLORS.pink}>.</Text>
            </Text>
          </YStack>
          <View style={styles.progressBadge}>
            <Text color={COLORS.background} fontSize={12} fontWeight="900">
              FAIXA {String(dashboard.summary.level).padStart(2, '0')}
            </Text>
          </View>
        </XStack>

        {activePage === 'home' ? (
          <FinanceOverview
            summary={dashboard.summary}
            transactions={dashboard.transactions}
            error={error}
            onAddTransaction={() => {
              setError('');
              setFormVisible(true);
            }}
            onDeleteTransaction={(transaction) => {
              setDeleteError('');
              setTransactionToDelete(transaction);
            }}
          />
        ) : (
          <FinanceDashboard
            analytics={dashboard.analytics}
            summary={dashboard.summary}
            error={error}
            onAddTransaction={() => {
              setError('');
              setFormVisible(true);
            }}
          />
        )}
      </ScrollView>

      <XStack gap={10} style={styles.navigation}>
        <Button
          backgroundColor={activePage === 'home' ? COLORS.lime : COLORS.surface}
          color={activePage === 'home' ? COLORS.background : COLORS.white}
          flex={1}
          fontSize={12}
          fontWeight="900"
          h={48}
          onPress={() => setActivePage('home')}
          rounded={14}
        >
          INÍCIO
        </Button>
        <Button
          backgroundColor={activePage === 'dashboard' ? COLORS.lime : COLORS.surface}
          color={activePage === 'dashboard' ? COLORS.background : COLORS.white}
          flex={1}
          fontSize={12}
          fontWeight="900"
          h={48}
          onPress={() => setActivePage('dashboard')}
          rounded={14}
        >
          RESUMO
        </Button>
      </XStack>

      <TransactionFormModal
        visible={formVisible}
        onClose={() => setFormVisible(false)}
        onSubmit={async (transaction) => {
          await createTransaction(transaction);
        }}
        onSaved={() => {
          void refreshDashboard().catch((refreshError: unknown) => {
            const message = refreshError instanceof Error
              ? refreshError.message
              : 'Não foi possível atualizar os dados financeiros.';
            setError(`Lançamento salvo, mas o resumo não pôde ser atualizado: ${message}`);
          });
        }}
      />
      <DeleteConfirmationModal
        transaction={transactionToDelete}
        deleting={deleting}
        error={deleteError}
        onCancel={() => {
          setTransactionToDelete(null);
          setDeleteError('');
        }}
        onConfirm={() => void confirmDeleteTransaction()}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <TamaguiProvider config={tamaguiConfig} defaultTheme="dark">
        <AppContent />
      </TamaguiProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: HEX.background,
  },
  scroll: {
    flex: 1,
  },
  page: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 30,
  },
  progressBadge: {
    backgroundColor: HEX.orange,
    borderRadius: 99,
    paddingHorizontal: 14,
    paddingVertical: 9,
    transform: [{ rotate: '4deg' }],
  },
  navigation: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: '#34342D',
    backgroundColor: HEX.background,
  },
});
