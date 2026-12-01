import { useState } from 'react';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';
import { Button, Input, Text, YStack } from 'tamagui';
import { dateFromInputValue, dateInputValue } from '../financeDate';
import { COLORS } from '../theme';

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
    <YStack gap={8}>
      <Text color={COLORS.muted} fontSize={11} fontWeight="800" letterSpacing={1}>
        {label}
      </Text>
      {Platform.OS === 'web' ? (
        <Input
          autoCapitalize="none"
          backgroundColor={COLORS.field}
          borderColor={COLORS.fieldBorder}
          color={COLORS.white}
          onChangeText={onChange}
          placeholder="AAAA-MM-DD"
          value={value}
        />
      ) : (
        <Button
          backgroundColor={COLORS.field}
          borderColor={COLORS.fieldBorder}
          borderWidth={1}
          color={COLORS.white}
          h={44}
          onPress={() => setPickerVisible((current) => !current)}
          rounded={13}
        >
          {value
            ? selectedDate.toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })
            : 'Selecionar data'}
        </Button>
      )}
      {pickerVisible && Platform.OS !== 'web' ? (
        <YStack gap={8}>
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
            <Button
              backgroundColor={COLORS.line}
              color={COLORS.white}
              h={40}
              onPress={() => setPickerVisible(false)}
            >
              CONCLUIR DATA
            </Button>
          ) : null}
        </YStack>
      ) : null}
    </YStack>
  );
}
