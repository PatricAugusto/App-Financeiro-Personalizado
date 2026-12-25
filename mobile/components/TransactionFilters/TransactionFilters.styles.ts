import { StyleSheet } from 'react-native';
import { HEX } from '../../theme';

export const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  // minWidth 0 deixa o campo encolher ao lado dos botões na web.
  flex: {
    flex: 1,
    minWidth: 0,
  },
  panel: {
    backgroundColor: HEX.panel,
    borderColor: HEX.line,
    borderWidth: 1,
    gap: 14,
    padding: 12,
  },
  group: {
    gap: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    minHeight: 34,
  },
});
