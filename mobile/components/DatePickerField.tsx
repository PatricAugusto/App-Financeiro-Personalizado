import { useState } from 'react';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Platform, StyleSheet, View } from 'react-native';
import { dateFromInputValue, dateInputValue } from '../financeDate';
import { Btn, Field, FieldLabel } from './ui';

export function DatePickerField({
  label,
  value,
  onChange,
  maximumDate,
}: {
  label: string;
  value: string;
  onChange: (date: string) => void;
  maximumDate?: Date;
}) {
  const [pickerVisible, setPickerVisible] = useState(false);
  const selectedDate = value ? dateFromInputValue(value) : new Date();

  return (
    <View style={styles.group}>
      <FieldLabel>{label}</FieldLabel>
      {Platform.OS === 'web' ? (
        <Field
          autoCapitalize="none"
          onChangeText={onChange}
          placeholder="AAAA-MM-DD"
          value={value}
        />
      ) : (
        <Btn
          label={value
            ? selectedDate.toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
            : 'Selecionar data'}
          onPress={() => setPickerVisible((current) => !current)}
        />
      )}
      {pickerVisible && Platform.OS !== 'web' ? (
        <View style={styles.group}>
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
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: 8,
  },
});
