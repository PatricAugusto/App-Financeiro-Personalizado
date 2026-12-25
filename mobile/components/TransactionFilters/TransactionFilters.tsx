import { useState } from 'react';
import { View } from 'react-native';
import type { Category, TransactionFilters as TransactionFilterValues } from '../../financeDatabase';
import { parseAmount } from '../../financeFormat';
import { HEX } from '../../theme';
import { DatePickerField } from '../DatePickerField/DatePickerField';
import { Btn } from '../Btn/Btn';
import { Field, FieldLabel } from '../Field/Field';
import { Txt } from '../Txt/Txt';
import { Icon } from '../Icon/Icon';
import { styles } from './TransactionFilters.styles';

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
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <Field
          autoCapitalize="sentences"
          onChangeText={setSearch}
          placeholder="Buscar"
          style={styles.flex}
          value={search}
        />
        <Btn
          accessibilityLabel="Filtros"
          icon={<Icon color={expanded ? HEX.void : HEX.bone} name="filter" size={18} />}
          label={filterCount > 0 ? String(filterCount) : undefined}
          onPress={() => setExpanded((current) => !current)}
          selected={expanded}
        />
      </View>

      {expanded ? (
        <View style={styles.panel}>
          <View style={styles.group}>
            <FieldLabel>Categoria</FieldLabel>
            <View style={styles.chips}>
              <Btn
                label="Todas"
                onPress={() => setCategory('')}
                selected={!category}
                style={styles.chip}
              />
              {categories.map((item) => (
                <Btn
                  key={item.id}
                  label={item.name}
                  onPress={() => setCategory(item.name)}
                  selected={category === item.name}
                  style={styles.chip}
                />
              ))}
            </View>
          </View>

          <View style={styles.group}>
            <FieldLabel>Tipo</FieldLabel>
            <View style={styles.chips}>
              <Btn label="Todos" onPress={() => setKind('all')} selected={kind === 'all'} style={styles.chip} />
              <Btn label="Receitas" onPress={() => setKind('income')} selected={kind === 'income'} style={styles.chip} />
              <Btn label="Despesas" onPress={() => setKind('expense')} selected={kind === 'expense'} style={styles.chip} />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.flex}>
              <DatePickerField label="De" value={fromDate} onChange={setFromDate} />
            </View>
            <View style={styles.flex}>
              <DatePickerField label="Até" value={toDate} onChange={setToDate} />
            </View>
          </View>

          <View style={styles.row}>
            <Field
              keyboardType="decimal-pad"
              onChangeText={setMinimum}
              placeholder="Valor mínimo"
              style={styles.flex}
              value={minimum}
            />
            <Field
              keyboardType="decimal-pad"
              onChangeText={setMaximum}
              placeholder="Valor máximo"
              style={styles.flex}
              value={maximum}
            />
          </View>

          {error ? <Txt color={HEX.alert} size={12}>{error}</Txt> : null}
          <View style={styles.row}>
            <Btn label="Limpar" onPress={clearFilters} style={styles.flex} />
            <Btn label="Aplicar" onPress={applyFilters} style={styles.flex} variant="primary" />
          </View>
        </View>
      ) : search ? (
        <Btn label="Buscar" onPress={applyFilters} variant="primary" />
      ) : null}
    </View>
  );
}

