import { StyleSheet } from 'react-native';
import { HEX } from '../../theme';

export const styles = StyleSheet.create({
  container: {
    backgroundColor: HEX.void,
    flex: 1,
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
  },
  logo: {
    marginTop: 24,
  },
  loading: {
    marginBottom: 14,
    marginTop: 36,
  },
  stripes: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
  },
});
