import { StyleSheet } from 'react-native';
import { HEX } from '../../theme';

export const styles = StyleSheet.create({
  panel: {
    backgroundColor: HEX.panel,
    borderColor: HEX.line,
    borderWidth: 1,
    padding: 16,
  },
  cornerTop: {
    borderColor: HEX.acid,
    borderLeftWidth: 2,
    borderTopWidth: 2,
    height: 9,
    left: -1,
    position: 'absolute',
    top: -1,
    width: 9,
  },
  cornerBottom: {
    borderBottomWidth: 2,
    borderColor: HEX.acid,
    borderRightWidth: 2,
    bottom: -1,
    height: 9,
    position: 'absolute',
    right: -1,
    width: 9,
  },
});
