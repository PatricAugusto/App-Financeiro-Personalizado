import { useEffect, useState } from 'react';
import { Keyboard, ScrollView, View } from 'react-native';
import type {
  Category,
  LastCategories,
  NewTransaction,
  Transaction,
  TransactionKind,
} from '../../financeDatabase';
import { dateInputValue, storedDateInputValue } from '../../financeDate';
import { formatMoney } from '../../financeFormat';
import { HEX, resolveCategoryColor } from '../../theme';
import { BottomSheet } from '../BottomSheet/BottomSheet';
import { Btn } from '../Btn/Btn';
import { CategoryIcon } from '../CategoryIcon/CategoryIcon';
import { DatePickerField } from '../DatePickerField/DatePickerField';
import { Field } from '../Field/Field';
import { Icon } from '../Icon/Icon';
import { Keypad } from '../Keypad/Keypad';
import { Txt } from '../Txt/Txt';
import { styles } from './TransactionFormModal.styles';

const MAX_CENTS = 99_999_999_999;

export function TransactionFormModal({
  visible,
  categories,
  lastCategories,
  transaction,
  onClose,
  onSubmit,
  onSaved,
  onDelete,
}: {
  visible: boolean;
  categories: Category[];
  lastCategories: LastCategories;
  transaction: Transaction | null;
  onClose: () => void;
  onSubmit: (transaction: NewTransaction, id?: number) => Promise<void>;
  onSaved: () => void;
  onDelete: (transaction: Transaction) => void;
}) {
  // Título igual à categoria significa "sem descrição".
  const [title, setTitle] = useState(
    transaction && transaction.title !== transaction.category ? transaction.title : '',
  );
  const [cents, setCents] = useState(transaction?.amountCents ?? 0);
  const [kind, setKind] = useState<TransactionKind>(transaction?.kind ?? 'expense');
  const [pickedCategory, setPickedCategory] = useState(transaction?.category);
  const [typingTitle, setTypingTitle] = useState(false);
  const [date, setDate] = useState(
    transaction
      ? storedDateInputValue(transaction.createdAt)
      : dateInputValue(new Date()),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const availableCategories = categories.filter(
    (item) => !item.archived || item.name === transaction?.category,
  );
  const lastCategory = availableCategories.find(
    (item) => item.name === lastCategories[kind],
  );
  const suggested = lastCategory ?? availableCategories[0];
  const category = pickedCategory ?? suggested?.name ?? '';
  // A sugerida vem primeiro, para ficar visível sem rolar.
  const orderedCategories = suggested
    ? [suggested, ...availableCategories.filter((item) => item !== suggested)]
    : availableCategories;

  // No Android, fechar o teclado não tira o foco do campo.
  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidHide', () => setTypingTitle(false));
    return () => subscription.remove();
  }, []);

  function typeDigits(digits: string) {
    setError('');
    setCents((current) => {
      const next = Number(`${current}${digits}`);
      return next > MAX_CENTS ? current : next;
    });
  }

  function closeForm() {
    if (!saving) {
      setError('');
      onClose();
    }
  }

  async function saveTransaction() {
    if (cents <= 0) {
      setError('Digite um valor maior que zero.');
      return;
    }
    if (!category) {
      setError('Selecione uma categoria.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSubmit({
        title: title.trim() || category,
        amountCents: cents,
        kind,
        category,
        date,
      }, transaction?.id);
      onClose();
      onSaved();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível salvar o registro.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <BottomSheet
      busy={saving}
      onClose={closeForm}
      title={transaction ? 'Editar' : 'Novo'}
      visible={visible}
    >
      <View style={styles.form}>
        <View style={styles.row}>
          <Btn
            label="Despesa"
            onPress={() => setKind('expense')}
            selected={kind === 'expense'}
            style={styles.flex}
          />
          <Btn
            label="Receita"
            onPress={() => setKind('income')}
            selected={kind === 'income'}
            style={styles.flex}
          />
        </View>

        <View accessibilityLabel={`Valor: ${formatMoney(cents)}`} accessibilityLiveRegion="polite" accessible>
          <Txt
            color={cents === 0 ? HEX.ash : kind === 'income' ? HEX.acid : HEX.bone}
            numberOfLines={1}
            size={36}
            style={styles.amount}
            weight="bold"
          >
            {formatMoney(cents)}
          </Txt>
        </View>

        <ScrollView
          contentContainerStyle={styles.chips}
          horizontal
          keyboardShouldPersistTaps="handled"
          showsHorizontalScrollIndicator={false}
        >
          {orderedCategories.map((item) => (
            <Btn
              key={item.id}
              icon={(
                <CategoryIcon
                  color={category === item.name ? HEX.void : resolveCategoryColor(item.color)}
                  icon={item.icon}
                  size={16}
                />
              )}
              label={item.name}
              onPress={() => setPickedCategory(item.name)}
              selected={category === item.name}
            />
          ))}
        </ScrollView>

        <View style={styles.details}>
          <Field
            accessibilityLabel="Descrição (opcional)"
            autoCapitalize="sentences"
            maxLength={80}
            onBlur={() => setTypingTitle(false)}
            onChangeText={setTitle}
            onFocus={() => setTypingTitle(true)}
            placeholder="Descrição (opcional)"
            returnKeyType="done"
            style={styles.description}
            value={title}
          />
          <DatePickerField compact label="Data" maximumDate={new Date()} onChange={setDate} value={date} />
        </View>

        {typingTitle ? null : (
          <Keypad
            onBackspace={() => setCents((current) => Math.floor(current / 10))}
            onClear={() => setCents(0)}
            onDigits={typeDigits}
          />
        )}

        {error ? <Txt color={HEX.alert}>{error}</Txt> : null}
        <View style={styles.row}>
          {transaction ? (
            <Btn
              accessibilityLabel="Excluir"
              disabled={saving}
              icon={<Icon color={HEX.alert} name="trash" size={20} />}
              onPress={() => onDelete(transaction)}
              style={styles.delete}
              variant="danger"
            />
          ) : null}
          <Btn
            arrow
            disabled={saving || cents === 0}
            label={saving ? 'Salvando...' : 'Salvar'}
            onPress={() => void saveTransaction()}
            style={styles.save}
            variant="primary"
          />
        </View>
      </View>
    </BottomSheet>
  );
}
