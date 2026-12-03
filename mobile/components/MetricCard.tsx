import { Platform } from 'react-native';
import { Card, Text, XStack } from 'tamagui';
import { formatFinancialValue } from '../financeFormat';
import { COLORS } from '../theme';

export function MetricCard({
  label,
  value,
  showFinancialValues,
  color,
  symbol,
}: {
  label: string;
  value: number;
  showFinancialValues: boolean;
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
      <XStack items="center" gap={4} style={{ flexDirection: 'row' }}>
        <Text
          color={COLORS.muted}
          flex={1}
          fontSize={9}
          fontWeight="900"
          letterSpacing={0.6}
          numberOfLines={2}
        >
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
        {formatFinancialValue(value, showFinancialValues)}
      </Text>
    </Card>
  );
}
