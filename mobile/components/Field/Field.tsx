import { TextInput, type TextInputProps } from 'react-native';
import { HEX } from '../../theme';
import { Txt } from '../Txt/Txt';
import { styles } from './Field.styles';

export function Field(props: TextInputProps) {
  return (
    <TextInput
      cursorColor={HEX.acid}
      placeholderTextColor={HEX.ash}
      selectionColor={HEX.acid}
      {...props}
      style={[styles.field, props.style]}
    />
  );
}

export function FieldLabel({ children }: { children: string }) {
  return (
    <Txt color={HEX.ash} size={10} weight="medium" style={styles.label}>{children}</Txt>
  );
}
