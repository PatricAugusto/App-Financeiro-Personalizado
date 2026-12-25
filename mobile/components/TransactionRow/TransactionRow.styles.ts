import { StyleSheet } from 'react-native';
import { HEX } from '../../theme';

export const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: HEX.panel,
    borderColor: HEX.line,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 10,
  },
  pressed: {
    backgroundColor: HEX.raised,
  },
  icon: {
    alignItems: 'center',
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  title: {
    flex: 1,
  },
});
