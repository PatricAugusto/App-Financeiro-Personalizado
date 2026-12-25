import { StyleSheet } from 'react-native';
import { HEX } from '../../theme';

export const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: HEX.panel,
    borderWidth: 1,
    gap: 10,
    justifyContent: 'center',
    padding: 6,
    width: '31.5%',
  },
  faded: {
    opacity: 0.4,
  },
  pressed: {
    backgroundColor: HEX.raised,
  },
});
