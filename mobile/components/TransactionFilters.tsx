import { useState } from 'react';
import { Button, Input, Text, XStack, YStack } from 'tamagui';
import type { Category, TransactionFilters as TransactionFilterValues } from '../financeDatabase';
import { parseAmount } from '../financeFormat';
import { COLORS } from '../theme';
import { DatePickerField } from './DatePickerField';

export function TransactionFilters({
  categories,
  activeFilters,
  onApply,
}: {
  categories: Category[];
  activeFilters: TransactionFilterValues;
  onApply: (filters: TransactionFilterValues) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [search, setSearch] = useState(activeFilters.search ?? '');
  const [category, setCategory] = useState(activeFilters.category ?? '');
  const [kind, setKind] = useState<TransactionFilterValues['kind']>(
    activeFilters.kind ?? 'all',
  );
  const [fromDate, setFromDate] = useState(activeFilters.fromDate ?? '');
  const [toDate, setToDate] = useState(activeFilters.toDate ?? '');
  const [minimum, setMinimum] = useState('');
  const [maximum, setMaximum] = useState('');
  const [error, setError] = useState('');

  const filterCount = [
    activeFilters.search,
    activeFilters.category,
    activeFilters.kind && activeFilters.kind !== 'all',
    activeFilters.fromDate,
    activeFilters.toDate,
    activeFilters.minAmountCents !== null && activeFilters.minAmountCents !== undefined,
    activeFilters.maxAmountCents !== null && activeFilters.maxAmountCents !== undefined,
  ].filter(Boolean).length;

  function applyFilters() {
    const minAmountCents = minimum.trim() ? parseAmount(minimum) : null;
    const maxAmountCents = maximum.trim() ? parseAmount(maximum) : null;
    if (minimum.trim() && minAmountCents === null) {
      setError('Informe um valor mínimo válido.');
      return;
    }
    if (maximum.trim() && maxAmountCents === null) {
      setError('Informe um valor máximo válido.');
      return;
    }
    setError('');
    onApply({
      search: search.trim(),
      category,
      kind,
      fromDate,
      toDate,
      minAmountCents,
      maxAmountCents,
    });
  }

  function clearFilters() {
    setSearch('');
    setCategory('');
    setKind('all');
    setFromDate('');
    setToDate('');
    setMinimum('');
    setMaximum('');
    setError('');
    onApply({});
  }

  return (
    <YStack gap={10} mb={12}>
      <XStack gap={8} style={{ flexDirection: 'row' }}>
        <Input
          autoCapitalize="sentences"
          backgroundColor={COLORS.surface}
          borderColor={COLORS.line}
          color={COLORS.white}
          flex={1}
          onChangeText={setSearch}
          placeholder="Buscar lançamento"
          value={search}
        />
        <Button
          backgroundColor={expanded ? COLORS.lime : COLORS.surface}
          color={expanded ? COLORS.background : COLORS.white}
          fontSize={10}
          fontWeight="900"
          h={44}
          onPress={() => setExpanded((current) => !current)}
          rounded={12}
        >
          FILTROS{filterCount > 0 ? ` · ${filterCount}` : ''}
        </Button>
      </XStack>

      {expanded ? (
        <YStack
          backgroundColor={COLORS.surface}
          borderColor={COLORS.line}
          borderWidth={1}
          gap={12}
          p={12}
          rounded={14}
        >
          <YStack gap={7}>
            <FilterLabel>CATEGORIA</FilterLabel>
            <XStack flexWrap="wrap" gap={6} style={{ flexDirection: 'row' }}>
              <FilterChoice
                label="Todas"
                selected={!category}
                onPress={() => setCategory('')}
              />
              {categories.map((item) => (
                <FilterChoice
                  key={item.id}
                  label={`${item.icon} ${item.name}`}
                  selected={category === item.name}
                  onPress={() => setCategory(item.name)}
                />
              ))}
            </XStack>
          </YStack>

          <YStack gap={7}>
            <FilterLabel>TIPO</FilterLabel>
            <XStack gap={6} style={{ flexDirection: 'row' }}>
              <FilterChoice label="Todos" selected={kind === 'all'} onPress={() => setKind('all')} />
              <FilterChoice
                label="Receitas"
                selected={kind === 'income'}
                onPress={() => setKind('income')}
              />
              <FilterChoice
                label="Despesas"
                selected={kind === 'expense'}
                onPress={() => setKind('expense')}
              />
            </XStack>
          </YStack>

          <XStack gap={8} style={{ flexDirection: 'row' }}>
            <YStack flex={1}>
              <DatePickerField label="DE" value={fromDate} onChange={setFromDate} />
            </YStack>
            <YStack flex={1}>
              <DatePickerField label="ATÉ" value={toDate} onChange={setToDate} />
            </YStack>
          </XStack>

          <XStack gap={8} style={{ flexDirection: 'row' }}>
            <Input
              backgroundColor={COLORS.field}
              borderColor={COLORS.fieldBorder}
              color={COLORS.white}
              flex={1}
              keyboardType="decimal-pad"
              onChangeText={setMinimum}
              placeholder="Valor mínimo"
              value={minimum}
            />
            <Input
              backgroundColor={COLORS.field}
              borderColor={COLORS.fieldBorder}
              color={COLORS.white}
              flex={1}
              keyboardType="decimal-pad"
              onChangeText={setMaximum}
              placeholder="Valor máximo"
              value={maximum}
            />
          </XStack>

          {error ? <Text color={COLORS.pink} fontSize={12}>{error}</Text> : null}
          <XStack gap={8} style={{ flexDirection: 'row' }}>
            <Button
              backgroundColor={COLORS.line}
              color={COLORS.white}
              flex={1}
              h={42}
              onPress={clearFilters}
              rounded={12}
            >
              LIMPAR
            </Button>
            <Button
              backgroundColor={COLORS.lime}
              color={COLORS.background}
              flex={1}
              fontWeight="900"
              h={42}
              onPress={applyFilters}
              rounded={12}
            >
              APLICAR
            </Button>
          </XStack>
        </YStack>
      ) : search ? (
        <Button
          backgroundColor={COLORS.lime}
          color={COLORS.background}
          fontWeight="900"
          h={40}
          onPress={applyFilters}
          rounded={12}
        >
          BUSCAR
        </Button>
      ) : null}
    </YStack>
  );
}

function FilterLabel({ children }: { children: string }) {
  return (
    <Text color={COLORS.muted} fontSize={10} fontWeight="900" letterSpacing={0.8}>
      {children}
    </Text>
  );
}

function FilterChoice({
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
      backgroundColor={selected ? COLORS.lime : COLORS.field}
      color={selected ? COLORS.background : COLORS.white}
      fontSize={10}
      fontWeight="800"
      h={34}
      onPress={onPress}
      px={10}
      rounded={10}
    >
      {label}
    </Button>
  );
}
