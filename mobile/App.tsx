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
              : 'Não foi possível carregar os dados salvos no dispositivo.',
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
      setError('Preencha a descrição e um valor maior que zero.');
      return;
    }
    if (trimmedTitle.length > 80) {
      setError('A descrição pode ter no máximo 80 caracteres.');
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
          : 'Não foi possível salvar o lançamento.',
      );
    } finally {
      setSubmitting(false);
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
              LVL {String(summary.level).padStart(2, '0')}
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
              SALDO TOTAL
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
              SUA GRANA, SUAS REGRAS.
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
                MISSÃO: DOMINAR O MÊS
              </Text>
              <Text color={COLORS.muted} fontSize={12} mt={4}>
                +10 XP a cada lançamento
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
            {summary.xpToNextLevel - summary.xpIntoLevel} XP para o próximo nível
          </Text>
        </Card>

        <XStack gap={12} mt={16} style={{ flexDirection: 'row' }}>
          <MetricCard
            label="ENTROU NO MÊS"
            value={summary.incomeCents}
            color={COLORS.blue}
            symbol="↗"
          />
          <MetricCard
            label="SAIU NO MÊS"
            value={summary.expenseCents}
            color={COLORS.pink}
            symbol="↙"
          />
        </XStack>

        <XStack items="center" justify="space-between" mt={24} mb={12} style={{ flexDirection: 'row' }}>
          <YStack gap={0}>
            <Text color={COLORS.white} fontSize={20} fontWeight="900" letterSpacing={-0.6}>
              ÚLTIMAS MOVES
            </Text>
            <Text color={COLORS.muted} fontSize={11} letterSpacing={1}>
              CADA ESCOLHA CONTA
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
            + NOVO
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
              Seu mural ainda está vazio.
            </Text>
            <Text color={COLORS.muted} fontSize={13} mt={8}>
              Registre a primeira move e ganhe seus primeiros 10 XP.
            </Text>
          </Card>
        ) : (
          <YStack gap={8}>
            {transactions.map((transaction) => (
              <TransactionRow key={transaction.id} transaction={transaction} />
            ))}
          </YStack>
        )}

        <Text color="dust" fontSize={10} fontWeight="800" letterSpacing={1.3} text="center" mt={20}>
          KANE. NO CONTROLE.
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
                  REGISTRE SUA MOVE
                </Text>
                <Text color={COLORS.white} fontSize={24} fontWeight="900">
                  Novo lançamento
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
                DESCRIÇÃO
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
              {submitting ? 'SALVANDO...' : 'SALVAR E GANHAR +10 XP'}
            </Button>
            {error ? <Text color={COLORS.pink} fontSize={13}>{error}</Text> : null}
          </YStack>
        </KeyboardAvoidingView>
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
      ? 'SEM HISTÓRICO PARA COMPARAR'
      : 'SEM DESPESAS NO PERÍODO'
    : expenseChange === 0
      ? 'SEM VARIAÇÃO VS. MÊS ANTERIOR'
      : `${expenseChange > 0 ? '+' : ''}${expenseChangePercent}% VS. MÊS ANTERIOR`;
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
            DASHBOARD
          </Text>
          <Text color={COLORS.muted} fontSize={11} letterSpacing={1}>
            ANÁLISE DE {monthLabel}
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
          + NOVO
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
          GASTOS NO MÊS
        </Text>
        <Text color={COLORS.pink} fontSize={32} fontWeight="900" mt={8}>
          {formatMoney(summary.expenseCents)}
        </Text>
        <Text color={comparisonColor} fontSize={11} fontWeight="800" mt={8}>
          {comparisonLabel}
        </Text>
        {hasPreviousMonthData ? (
          <Text color={COLORS.muted} fontSize={11} mt={4}>
            Mês anterior: {formatMoney(previousMonthExpenseCents)}
          </Text>
        ) : null}
      </Card>

      <XStack gap={10} style={{ flexDirection: 'row' }}>
        <MetricCard
          label="ENTRADAS NO MÊS"
          value={summary.incomeCents}
          color={COLORS.blue}
          symbol="↗"
        />
        <MetricCard
          label="SAÍDAS NO MÊS"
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
          GASTOS POR CATEGORIA
        </Text>
        {analytics.categoryExpenses.length === 0 && !loading ? (
          <Text color={COLORS.muted} fontSize={13} mt={12}>
            Seus gastos por categoria aparecerão aqui.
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
          USO DAS ENTRADAS
        </Text>
        {incomeUsagePercent === null ? (
          <Text color={COLORS.muted} fontSize={13} mt={8}>
            Registre uma entrada para acompanhar quanto da renda foi utilizada.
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
              {incomeUsagePercent}% das entradas do mês foram usadas.
            </Text>
          </>
        )}
      </Card>
    </YStack>
  );
}

function TransactionRow({ transaction }: { transaction: Transaction }) {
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
