import { StyleSheet } from 'react-native';
import { HEX } from '../../theme';

export const styles = StyleSheet.create({
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  icon: {
    alignItems: 'center',
    borderColor: HEX.line,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  swatch: {
    borderColor: 'transparent',
    borderWidth: 2,
    height: 36,
    padding: 3,
    width: 36,
  },
  swatchSelected: {
    borderColor: HEX.bone,
  },
  swatchColor: {
    flex: 1,
  },
});
