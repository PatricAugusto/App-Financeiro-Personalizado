import { StyleSheet } from 'react-native';
import { HEX } from './theme';

export const styles = StyleSheet.create({
  screen: {
    backgroundColor: HEX.void,
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
    paddingHorizontal: 16,
  },
});
