import { StyleSheet } from 'react-native';
import { FONT, HEX } from '../../theme';

export const styles = StyleSheet.create({
  field: {
    backgroundColor: HEX.void,
    borderColor: HEX.line,
    borderWidth: 1,
    color: HEX.bone,
    fontFamily: FONT.regular,
    fontSize: 13,
    minHeight: 44,
    paddingHorizontal: 12,
  },
  label: {
    textTransform: 'uppercase',
  },
});
