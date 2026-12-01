import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  Button,
  Card,
  Input,
  Progress,
  Text,
  TamaguiProvider,
  XStack,
  YStack,
} from 'tamagui';
import {
  createTransaction,
  deleteTransaction,
  loadDashboard,
  type Analytics,
  type Summary,
  type Transaction,
  type TransactionKind,
} from './financeDatabase';
import tamaguiConfig from './tamagui.config';

const CATEGORIES = ['Comida', 'Transporte', 'Casa', 'Lazer', 'Trabalho', 'Outros'];
const COLORS = {
  background: 'ink',
  surface: 'panel',
  muted: 'dust',
  white: 'chalk',
  lime: 'acid',
  pink: 'pink',
  orange: 'orange',
  blue: 'blue',
  line: 'line',
  field: 'field',
  fieldBorder: 'fieldBorder',
} as const;

const HEX = {
  background: '#11110F',
  muted: '#88877F',
  lime: '#D5FF36',
  pink: '#FF4FA3',
  orange: '#FF793F',
  blue: '#74D7FF',
} as const;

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

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

function formatMoney(cents: number) {
  return currency.format(cents / 100);
}

function parseAmount(value: string) {
  const normalized = value.trim().includes(',')
    ? value.trim().replace(/\./g, '').replace(',', '.')
    : value.trim();
  const amount = Number(normalized);

  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }

  return Math.round(amount * 100);
}

function AppContent() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<Summary>(emptySummary);
  const [analytics, setAnalytics] = useState<Analytics>({
    categoryExpenses: [],
    previousMonthExpenseCents: 0,
  });
  const [activePage, setActivePage] = useState<'home' | 'dashboard'>('home');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [kind, setKind] = useState<TransactionKind>('expense');
  const [category, setCategory] = useState(CATEGORIES[0]);

  useEffect(() => {
    let active = true;
    loadDashboard()
      .then((dashboard) => {
        if (active) {
          setTransactions(dashboard.transactions);
          setSummary(dashboard.summary);
          setAnalytics(dashboard.analytics);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Não foi possível carregar seu grimório financeiro.',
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

  async function saveTransaction() {
    const trimmedTitle = title.trim();
    const amountCents = parseAmount(amount);
    if (!trimmedTitle || amountCents === null) {
      setError('Informe o nome do registro e um valor maior que zero.');
      return;
    }
    if (trimmedTitle.length > 80) {
      setError('O nome do registro deve ter no máximo 80 caracteres.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await createTransaction({
        title: trimmedTitle,
        amountCents,
        kind,
        category,
      });

      setTitle('');
      setAmount('');
      setKind('expense');
      setCategory(CATEGORIES[0]);
      setModalVisible(false);
      const dashboard = await loadDashboard();
      setTransactions(dashboard.transactions);
      setSummary(dashboard.summary);
      setAnalytics(dashboard.analytics);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível registrar esta jornada.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmDeleteTransaction() {
    if (!transactionToDelete || deleting) {
      return;
    }

    const selectedTransaction = transactionToDelete;
    setDeleting(true);
    setDeleteError('');
    let deleted = false;

    try {
      await deleteTransaction(selectedTransaction.id);
      deleted = true;
      setTransactionToDelete(null);
      setTransactions((current) =>
        current.filter((transaction) => transaction.id !== selectedTransaction.id),
      );

      const dashboard = await loadDashboard();
      setTransactions(dashboard.transactions);
      setSummary(dashboard.summary);
      setAnalytics(dashboard.analytics);
    } catch (deleteFailure) {
      const message = deleteFailure instanceof Error
        ? deleteFailure.message
        : 'Não foi possível atualizar o grimório.';

      if (deleted) {
        setError(`O registro foi apagado, mas o painel não pôde ser atualizado: ${message}`);
      } else {
        setDeleteError(message);
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.page}
        showsVerticalScrollIndicator={false}
      >
        <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
          <YStack gap={0}>
            <Text color={COLORS.lime} fontSize={12} fontWeight="900" letterSpacing={2}>
              FINANÇAS
            </Text>
            <Text color={COLORS.white} fontSize={26} fontWeight="900" letterSpacing={-1.5}>
              KANE<Text color={COLORS.pink}>.</Text>
            </Text>
          </YStack>
          <View style={styles.levelBadge}>
            <Text color={COLORS.background} fontSize={12} fontWeight="900">
              NÍVEL {String(summary.level).padStart(2, '0')}
            </Text>
          </View>
        </XStack>

        {activePage === 'home' ? (
          <>
        <Card
          backgroundColor={COLORS.lime}
          borderColor={COLORS.lime}
          rounded={26}
          borderWidth={1}
          p={20}
          mt={20}
          style={styles.heroCard}
        >
          <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
            <Text color={COLORS.background} fontSize={11} fontWeight="900" letterSpacing={1.5}>
              TESOURO TOTAL
            </Text>
            <Text color={COLORS.background} fontSize={22}>✳</Text>
          </XStack>
          <Text
            color={COLORS.background}
            fontSize={34}
            fontWeight="900"
            letterSpacing={-1.8}
            mt={12}
            numberOfLines={1}
            {...(Platform.OS === 'web' ? {} : { adjustsFontSizeToFit: true })}
          >
            {formatMoney(summary.balanceCents)}
          </Text>
          <XStack items="center" justify="space-between" mt={16} style={{ flexDirection: 'row' }}>
            <Text color={COLORS.background} fontSize={12} fontWeight="700">
              SEU TESOURO, SUA ESTRATÉGIA.
            </Text>
            <Text color={COLORS.background} fontSize={12} fontWeight="900">
              #{String(summary.transactionCount).padStart(3, '0')}
            </Text>
          </XStack>
        </Card>

        <Card
          backgroundColor={COLORS.surface}
          borderColor={COLORS.line}
          rounded={20}
          borderWidth={1}
          p={16}
          mt={16}
        >
          <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
            <YStack>
              <Text color={COLORS.white} fontSize={15} fontWeight="900">
                MISSÃO DO MÊS
              </Text>
              <Text color={COLORS.muted} fontSize={12} mt={4}>
                +10 XP por registro
              </Text>
            </YStack>
            <Text color={COLORS.orange} fontSize={24} fontWeight="900">
              {summary.xp} XP
            </Text>
          </XStack>
          <Progress
            value={summary.xpIntoLevel}
            max={summary.xpToNextLevel}
            backgroundColor={COLORS.line}
            style={{ height: 9, marginTop: 12 }}
          >
            <Progress.Indicator backgroundColor={COLORS.pink} />
          </Progress>
          <Text color={COLORS.muted} fontSize={11} mt={8}>
            {summary.xpToNextLevel - summary.xpIntoLevel} XP até o próximo nível
          </Text>
        </Card>

        <XStack gap={12} mt={16} style={{ flexDirection: 'row' }}>
          <MetricCard
            label="OURO OBTIDO"
            value={summary.incomeCents}
            color={COLORS.blue}
            symbol="↗"
          />
          <MetricCard
            label="OURO GASTO"
            value={summary.expenseCents}
            color={COLORS.pink}
            symbol="↙"
          />
        </XStack>

        <XStack items="center" justify="space-between" mt={24} mb={12} style={{ flexDirection: 'row' }}>
          <YStack gap={0}>
            <Text color={COLORS.white} fontSize={20} fontWeight="900" letterSpacing={-0.6}>
              ÚLTIMOS REGISTROS
            </Text>
            <Text color={COLORS.muted} fontSize={11} letterSpacing={1}>
              CADA ESCOLHA FORJA SUA JORNADA
            </Text>
          </YStack>
          <Button
            backgroundColor={COLORS.pink}
            rounded={14}
            color={COLORS.white}
            fontSize={15}
            fontWeight="900"
            h={44}
            onPress={() => {
              setError('');
              setModalVisible(true);
            }}
          >
            + REGISTRO
          </Button>
        </XStack>

        {error ? (
          <Text color={COLORS.pink} fontSize={13} mb={12}>
            {error}
          </Text>
        ) : null}
        {loading ? (
          <ActivityIndicator color={HEX.lime} style={styles.loader} />
        ) : transactions.length === 0 ? (
          <Card
            backgroundColor={COLORS.surface}
            borderColor="#34342D"
            rounded={18}
            borderWidth={1}
            p={16}
          >
            <Text color={COLORS.white} fontSize={15} fontWeight="800">
              Sua crônica ainda está vazia.
            </Text>
            <Text color={COLORS.muted} fontSize={13} mt={8}>
              Registre sua primeira entrada ou gasto e conquiste +10 XP.
            </Text>
          </Card>
        ) : (
          <YStack gap={8}>
            {transactions.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                onDelete={() => {
                  setDeleteError('');
                  setTransactionToDelete(transaction);
                }}
                transaction={transaction}
              />
            ))}
          </YStack>
        )}

        <Text color="dust" fontSize={10} fontWeight="800" letterSpacing={1.3} text="center" mt={20}>
          KANE. FORJE SUA JORNADA.
        </Text>
          </>
        ) : (
          <AnalyticsPage
            analytics={analytics}
            error={error}
            loading={loading}
            onAddTransaction={() => {
              setError('');
              setModalVisible(true);
            }}
            summary={summary}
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
          JORNADA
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
          DASHBOARD
        </Button>
      </XStack>

      <Modal
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
        transparent
        visible={modalVisible}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setModalVisible(false)} />
          <YStack
            backgroundColor={COLORS.surface}
            borderColor={COLORS.line}
            style={{ borderTopLeftRadius: 28, borderTopRightRadius: 28 }}
            borderWidth={1}
            gap={16}
            p={20}
            pb={28}
            w="100%"
          >
            <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
              <YStack>
                <Text color={COLORS.lime} fontSize={11} fontWeight="900" letterSpacing={1.4}>
                  ESCREVA SUA JORNADA
                </Text>
                <Text color={COLORS.white} fontSize={24} fontWeight="900">
                  Novo registro
                </Text>
              </YStack>
              <Button
                accessibilityLabel="Fechar formulário"
                backgroundColor={COLORS.line}
                rounded={20}
                color={COLORS.white}
                h={40}
                onPress={() => setModalVisible(false)}
                w={40}
              >
                ×
              </Button>
            </XStack>

            <XStack backgroundColor={COLORS.field} rounded={14} p={4} style={{ flexDirection: 'row' }}>
              <KindButton
                active={kind === 'expense'}
                label="GASTO"
                onPress={() => setKind('expense')}
                selectedColor={COLORS.pink}
              />
              <KindButton
                active={kind === 'income'}
                label="ENTRADA"
                onPress={() => setKind('income')}
                selectedColor={COLORS.blue}
              />
            </XStack>

            <YStack gap={8}>
              <Text color={COLORS.muted} fontSize={11} fontWeight="800" letterSpacing={1}>
                NOME DO REGISTRO
              </Text>
              <Input
                autoCapitalize="sentences"
                backgroundColor={COLORS.field}
                borderColor={COLORS.fieldBorder}
                rounded={13}
                color={COLORS.white}
                onChangeText={setTitle}
                placeholder="Ex.: almoço, salário..."
                value={title}
              />
            </YStack>

            <YStack gap={8}>
              <Text color={COLORS.muted} fontSize={11} fontWeight="800" letterSpacing={1}>
                VALOR (R$)
              </Text>
              <Input
                backgroundColor={COLORS.field}
                borderColor={COLORS.fieldBorder}
                rounded={13}
                color={COLORS.white}
                keyboardType="decimal-pad"
                onChangeText={setAmount}
                placeholder="0,00"
                value={amount}
              />
            </YStack>

            <YStack gap={8}>
              <Text color={COLORS.muted} fontSize={11} fontWeight="800" letterSpacing={1}>
                CATEGORIA
              </Text>
              <XStack flexWrap="wrap" gap={8} style={{ flexDirection: 'row' }}>
                {CATEGORIES.map((item) => (
                  <Button
                    key={item}
                    backgroundColor={category === item ? COLORS.lime : COLORS.field}
                    borderColor={category === item ? COLORS.lime : COLORS.fieldBorder}
                    rounded={18}
                    borderWidth={1}
                    color={category === item ? COLORS.background : COLORS.white}
                    h={36}
                    onPress={() => setCategory(item)}
                    px={12}
                  >
                    {item}
                  </Button>
                ))}
              </XStack>
            </YStack>

            <Button
              backgroundColor={COLORS.lime}
              rounded={14}
              color={COLORS.background}
              disabled={submitting}
              fontSize={14}
              fontWeight="900"
              h={52}
              onPress={() => void saveTransaction()}
              opacity={submitting ? 0.7 : 1}
            >
              {submitting ? 'REGISTRANDO...' : 'CONCLUIR E GANHAR +10 XP'}
            </Button>
            {error ? <Text color={COLORS.pink} fontSize={13}>{error}</Text> : null}
          </YStack>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        animationType="fade"
        onRequestClose={() => {
          if (!deleting) {
            setTransactionToDelete(null);
            setDeleteError('');
          }
        }}
        transparent
        visible={transactionToDelete !== null}
      >
        <View style={styles.deleteBackdrop}>
          <YStack
            backgroundColor={COLORS.surface}
            borderColor={COLORS.line}
            borderWidth={1}
            gap={14}
            p={20}
            rounded={20}
            style={styles.deleteCard}
          >
            <Text color={COLORS.pink} fontSize={12} fontWeight="900" letterSpacing={1}>
              REMOVER DA CRÔNICA?
            </Text>
            <Text color={COLORS.white} fontSize={15} fontWeight="700">
              {transactionToDelete?.title}
            </Text>
            <Text color={COLORS.muted} fontSize={13}>
              Este registro será apagado permanentemente do seu grimório.
            </Text>
            {deleteError ? (
              <Text color={COLORS.pink} fontSize={12}>
                {deleteError}
              </Text>
            ) : null}
            <XStack gap={10} style={{ flexDirection: 'row' }}>
              <Button
                backgroundColor={COLORS.line}
                color={COLORS.white}
                disabled={deleting}
                flex={1}
                fontSize={11}
                fontWeight="900"
                h={44}
                onPress={() => {
                  setTransactionToDelete(null);
                  setDeleteError('');
                }}
                rounded={12}
              >
                MANTER
              </Button>
              <Button
                backgroundColor={COLORS.pink}
                color={COLORS.white}
                disabled={deleting}
                flex={1}
                fontSize={11}
                fontWeight="900"
                h={44}
                onPress={() => void confirmDeleteTransaction()}
                opacity={deleting ? 0.7 : 1}
                rounded={12}
              >
                {deleting ? 'APAGANDO...' : 'APAGAR REGISTRO'}
              </Button>
            </XStack>
          </YStack>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function MetricCard({
  label,
  value,
  color,
  symbol,
}: {
  label: string;
  value: number;
  color: 'blue' | 'pink';
  symbol: string;
}) {
  return (
    <Card
      backgroundColor={COLORS.surface}
      borderColor={COLORS.line}
      rounded={18}
      borderWidth={1}
      flex={1}
      p={12}
    >
      <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
        <Text color={COLORS.muted} fontSize={9} fontWeight="900" letterSpacing={0.6}>
          {label}
        </Text>
        <Text color={color} fontSize={15} fontWeight="900">{symbol}</Text>
      </XStack>
      <Text
        color={color}
        fontSize={18}
        fontWeight="900"
        mt={12}
        numberOfLines={1}
        {...(Platform.OS === 'web' ? {} : { adjustsFontSizeToFit: true })}
      >
        {formatMoney(value)}
      </Text>
    </Card>
  );
}

function AnalyticsPage({
  analytics,
  error,
  loading,
  onAddTransaction,
  summary,
}: {
  analytics: Analytics;
  error: string;
  loading: boolean;
  onAddTransaction: () => void;
  summary: Summary;
}) {
  const monthLabel = new Date()
    .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    .toUpperCase();
  const previousMonthExpenseCents = analytics.previousMonthExpenseCents;
  const hasPreviousMonthData = previousMonthExpenseCents > 0;
  const expenseChange = summary.expenseCents - previousMonthExpenseCents;
  const expenseChangePercent = hasPreviousMonthData
    ? Math.round((expenseChange / previousMonthExpenseCents) * 100)
    : 0;
  const comparisonLabel = !hasPreviousMonthData
    ? summary.expenseCents > 0
      ? 'SEM CRÔNICA DO CICLO ANTERIOR'
      : 'NENHUM OURO GASTO NESTE CICLO'
    : expenseChange === 0
      ? 'GASTO IGUAL AO CICLO ANTERIOR'
      : `${expenseChange > 0 ? '+' : ''}${expenseChangePercent}% VS. CICLO ANTERIOR`;
  const comparisonColor = hasPreviousMonthData
    ? expenseChange > 0
      ? COLORS.pink
      : expenseChange < 0
        ? COLORS.blue
        : COLORS.muted
    : COLORS.muted;
  const incomeUsagePercent = summary.incomeCents > 0
    ? Math.round((summary.expenseCents / summary.incomeCents) * 100)
    : null;

  return (
    <YStack gap={14} mt={20}>
      <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
        <YStack gap={4}>
          <Text color={COLORS.white} fontSize={22} fontWeight="900">
            PAINEL DA GUILDA
          </Text>
          <Text color={COLORS.muted} fontSize={11} letterSpacing={1}>
            CRÔNICA DE {monthLabel}
          </Text>
        </YStack>
        <Button
          backgroundColor={COLORS.pink}
          color={COLORS.white}
          fontSize={12}
          fontWeight="900"
          h={42}
          onPress={onAddTransaction}
          rounded={14}
        >
          + REGISTRO
        </Button>
      </XStack>

      {error ? (
        <Text color={COLORS.pink} fontSize={13}>
          {error}
        </Text>
      ) : null}
      {loading ? <ActivityIndicator color={HEX.lime} style={styles.loader} /> : null}

      <Card
        backgroundColor={COLORS.surface}
        borderColor={COLORS.line}
        borderWidth={1}
        p={18}
        rounded={20}
      >
        <Text color={COLORS.muted} fontSize={11} fontWeight="900" letterSpacing={1}>
          OURO GASTO NO MÊS
        </Text>
        <Text color={COLORS.pink} fontSize={32} fontWeight="900" mt={8}>
          {formatMoney(summary.expenseCents)}
        </Text>
        <Text color={comparisonColor} fontSize={11} fontWeight="800" mt={8}>
          {comparisonLabel}
        </Text>
        {hasPreviousMonthData ? (
          <Text color={COLORS.muted} fontSize={11} mt={4}>
            Ciclo anterior: {formatMoney(previousMonthExpenseCents)}
          </Text>
        ) : null}
      </Card>

      <XStack gap={10} style={{ flexDirection: 'row' }}>
        <MetricCard
          label="OURO RECEBIDO"
          value={summary.incomeCents}
          color={COLORS.blue}
          symbol="↗"
        />
        <MetricCard
          label="OURO GASTO"
          value={summary.expenseCents}
          color={COLORS.pink}
          symbol="↙"
        />
      </XStack>

      <Card
        backgroundColor={COLORS.surface}
        borderColor={COLORS.line}
        borderWidth={1}
        p={16}
        rounded={20}
      >
        <Text color={COLORS.white} fontSize={15} fontWeight="900">
          DESTINO DO OURO
        </Text>
        {analytics.categoryExpenses.length === 0 && !loading ? (
          <Text color={COLORS.muted} fontSize={13} mt={12}>
            Seus registros revelarão onde o ouro está sendo gasto.
          </Text>
        ) : (
          <YStack gap={14} mt={14}>
            {analytics.categoryExpenses.map((category, index) => {
              const percentage = summary.expenseCents > 0
                ? Math.round((category.expenseCents / summary.expenseCents) * 100)
                : 0;
              const barColor = index % 2 === 0 ? HEX.pink : HEX.orange;

              return (
                <YStack key={category.category} gap={7}>
                  <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
                    <Text color={COLORS.white} fontSize={12} fontWeight="800">
                      {category.category}
                    </Text>
                    <Text color={COLORS.muted} fontSize={11}>
                      {formatMoney(category.expenseCents)} · {percentage}%
                    </Text>
                  </XStack>
                  <View style={styles.categoryBarTrack}>
                    <View
                      style={[
                        styles.categoryBarFill,
                        { width: `${percentage}%`, backgroundColor: barColor },
                      ]}
                    />
                  </View>
                </YStack>
              );
            })}
          </YStack>
        )}
      </Card>

      <Card
        backgroundColor={COLORS.surface}
        borderColor={COLORS.line}
        borderWidth={1}
        p={16}
        rounded={20}
      >
        <Text color={COLORS.white} fontSize={15} fontWeight="900">
          USO DAS RECOMPENSAS
        </Text>
        {incomeUsagePercent === null ? (
          <Text color={COLORS.muted} fontSize={13} mt={8}>
            Registre uma recompensa para calcular quanto da sua renda foi utilizada.
          </Text>
        ) : (
          <>
            <Progress
              value={Math.min(incomeUsagePercent, 100)}
              max={100}
              backgroundColor={COLORS.line}
              style={{ height: 9, marginTop: 12 }}
            >
              <Progress.Indicator backgroundColor={COLORS.blue} />
            </Progress>
            <Text color={COLORS.muted} fontSize={11} mt={8}>
              {incomeUsagePercent}% do ouro recebido neste ciclo foi gasto.
            </Text>
          </>
        )}
      </Card>
    </YStack>
  );
}

function TransactionRow({
  onDelete,
  transaction,
}: {
  onDelete: () => void;
  transaction: Transaction;
}) {
  const isIncome = transaction.kind === 'income';
  const color = isIncome ? COLORS.blue : COLORS.pink;
  const hexColor = isIncome ? HEX.blue : HEX.pink;
  const date = new Date(transaction.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });

  return (
    <XStack
      items="center"
      backgroundColor={COLORS.surface}
      borderColor={COLORS.line}
      rounded={16}
      borderWidth={1}
      gap={12}
      p={12}
      style={{ flexDirection: 'row' }}
    >
      <View style={[styles.transactionIcon, { backgroundColor: `${hexColor}20` }]}>
        <Text color={color} fontSize={18} fontWeight="900">
          {isIncome ? '↗' : '↙'}
        </Text>
      </View>
      <YStack flex={1} gap={4}>
        <Text color={COLORS.white} fontSize={14} fontWeight="800" numberOfLines={1}>
          {transaction.title}
        </Text>
        <Text color={COLORS.muted} fontSize={11}>
          {transaction.category} · {date}
        </Text>
      </YStack>
      <Text color={color} fontSize={14} fontWeight="900">
        {isIncome ? '+' : '−'} {formatMoney(transaction.amountCents)}
      </Text>
      <Button
        backgroundColor={COLORS.field}
        color={COLORS.pink}
        fontSize={9}
        fontWeight="900"
        h={34}
        onPress={onDelete}
        px={7}
        rounded={10}
      >
        APAGAR
      </Button>
    </XStack>
  );
}

function KindButton({
  active,
  label,
  onPress,
  selectedColor,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
  selectedColor: 'pink' | 'blue';
}) {
  return (
    <Button
      backgroundColor={active ? selectedColor : COLORS.field}
      rounded={11}
      color={active ? COLORS.background : COLORS.muted}
      flex={1}
      fontSize={12}
      fontWeight="900"
      h={42}
      onPress={onPress}
    >
      {label}
    </Button>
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
  navigation: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: '#34342D',
    backgroundColor: HEX.background,
  },
  page: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 30,
  },
  levelBadge: {
    backgroundColor: HEX.orange,
    borderRadius: 99,
    paddingHorizontal: 14,
    paddingVertical: 9,
    transform: [{ rotate: '4deg' }],
  },
  heroCard: {
    transform: [{ rotate: '-1deg' }],
  },
  loader: {
    marginVertical: 24,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.68)',
  },
  deleteBackdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: 'rgba(0,0,0,0.68)',
  },
  deleteCard: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  transactionIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryBarTrack: {
    height: 8,
    borderRadius: 99,
    backgroundColor: '#34342D',
    overflow: 'hidden',
  },
  categoryBarFill: {
    height: '100%',
    borderRadius: 99,
  },
});
