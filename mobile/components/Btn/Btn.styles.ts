import { StyleSheet } from 'react-native';
import { HEX } from '../../theme';

export const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderColor: HEX.line,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 12,
  },
  filled: {
    backgroundColor: HEX.acid,
    borderColor: HEX.acid,
  },
  danger: {
    borderColor: HEX.alert,
  },
  dangerFilled: {
    backgroundColor: HEX.alert,
  },
  withArrow: {
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  pressed: {
    opacity: 0.65,
  },
  disabled: {
    opacity: 0.35,
  },
  label: {
    textTransform: 'uppercase',
  },
});
