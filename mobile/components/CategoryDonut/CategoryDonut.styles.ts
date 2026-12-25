import { StyleSheet } from 'react-native';
import { HEX } from '../../theme';

export const styles = StyleSheet.create({
  wrapper: {
    gap: 14,
  },
  chart: {
    alignSelf: 'center',
  },
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 38,
  },
  centerValue: {
    alignSelf: 'stretch',
    textAlign: 'center',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    minHeight: 40,
    paddingHorizontal: 6,
  },
  rowActive: {
    backgroundColor: HEX.raised,
  },
  flex: {
    flex: 1,
  },
  share: {
    minWidth: 36,
    textAlign: 'right',
  },
});
