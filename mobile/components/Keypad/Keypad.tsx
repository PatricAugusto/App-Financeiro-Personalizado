import { Pressable, View } from 'react-native';
import { HEX } from '../../theme';
import { Icon } from '../Icon/Icon';
import { Txt } from '../Txt/Txt';
import { styles } from './Keypad.styles';

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['00', '0', 'back'],
];

export function Keypad({
  onDigits,
  onBackspace,
  onClear,
}: {
  onDigits: (digits: string) => void;
  onBackspace: () => void;
  onClear: () => void;
}) {
  return (
    <View style={styles.pad}>
      {ROWS.map((row) => (
        <View key={row[0]} style={styles.row}>
          {row.map((key) => (
            <Pressable
              accessibilityHint={key === 'back' ? 'Segure para limpar o valor' : undefined}
              accessibilityLabel={key === 'back' ? 'Apagar' : key}
              accessibilityRole="button"
              key={key}
              onLongPress={key === 'back' ? onClear : undefined}
              onPress={() => (key === 'back' ? onBackspace() : onDigits(key))}
              style={({ pressed }) => [styles.key, pressed && styles.pressed]}
            >
              {key === 'back' ? (
                <Icon color={HEX.ash} name="backspace" size={24} />
              ) : (
                <Txt size={22} weight="medium">{key}</Txt>
              )}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}
