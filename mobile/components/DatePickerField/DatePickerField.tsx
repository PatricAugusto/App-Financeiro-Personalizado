import { useState } from 'react';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Keyboard, Platform, View } from 'react-native';
import { dateFromInputValue, dateInputValue } from '../../financeDate';
import { Btn } from '../Btn/Btn';
import { Field, FieldLabel } from '../Field/Field';
import { styles } from './DatePickerField.styles';

// No modo compacto o calendário é irmão do botão, para ocupar a linha de baixo.
export function DatePickerField({
  label,
  value,
  onChange,
  maximumDate,
  compact = false,
}: {
  compact?: boolean;
  label: string;
  value: string;
  onChange: (date: string) => void;
  maximumDate?: Date;
}) {
  const [pickerVisible, setPickerVisible] = useState(false);
  const selectedDate = value ? dateFromInputValue(value) : new Date();

  const isToday = value === dateInputValue(new Date());
  const trigger = Platform.OS === 'web' ? (
    <Field
      accessibilityLabel={label}
      autoCapitalize="none"
      onChangeText={onChange}
      placeholder="AAAA-MM-DD"
      style={compact && styles.compactField}
      value={value}
    />
  ) : (
    <Btn
      accessibilityLabel={`${label}: ${value}`}
      label={!value
        ? 'Selecionar data'
        : compact && isToday
          ? 'Hoje'
          : selectedDate.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: 'short',
            year: compact ? undefined : 'numeric',
          })}
      onPress={() => {
        Keyboard.dismiss();
        setPickerVisible((current) => !current);
      }}
    />
  );
  const picker = pickerVisible && Platform.OS !== 'web' ? (
    <View style={[styles.group, compact && styles.fullWidth]}>
      <DateTimePicker
        maximumDate={maximumDate}
        mode="date"
        value={selectedDate}
        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
        onChange={(event: DateTimePickerEvent, pickedDate?: Date) => {
          if (Platform.OS !== 'ios' || event.type === 'dismissed') {
            setPickerVisible(false);
          }
          if (pickedDate) {
            onChange(dateInputValue(pickedDate));
          }
        }}
      />
      {Platform.OS === 'ios' ? (
        <Btn label="Concluir data" onPress={() => setPickerVisible(false)} />
      ) : null}
    </View>
  ) : null;

  if (compact) {
    return (
      <>
        {trigger}
        {picker}
      </>
    );
  }

  return (
    <View style={styles.group}>
      <FieldLabel>{label}</FieldLabel>
      {trigger}
      {picker}
    </View>
  );
}
