import { StyleSheet } from 'react-native';
import { HEX } from '../../theme';

export const styles = StyleSheet.create({
  row: {
    backgroundColor: HEX.void,
    borderColor: HEX.line,
    borderWidth: 1,
    gap: 10,
    padding: 12,
  },
  summary: {
    gap: 10,
  },
  line: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  editor: {
    gap: 8,
  },
  flex: {
    flex: 1,
  },
});
