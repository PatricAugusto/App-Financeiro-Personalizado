import { StyleSheet } from 'react-native';
import { HEX } from '../../theme';

export const styles = StyleSheet.create({
  pad: {
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 6,
  },
  key: {
    alignItems: 'center',
    backgroundColor: HEX.raised,
    flex: 1,
    height: 48,
    justifyContent: 'center',
  },
  pressed: {
    backgroundColor: HEX.line,
  },
});
