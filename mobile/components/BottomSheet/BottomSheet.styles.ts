import { StyleSheet } from 'react-native';
import { HEX } from '../../theme';

export const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: 'rgba(10,11,10,0.88)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  outside: {
    flex: 1,
  },
  sheet: {
    backgroundColor: HEX.panel,
    borderTopColor: HEX.acid,
    borderTopWidth: 2,
    flexShrink: 1,
    maxHeight: '92%',
  },
  content: {
    gap: 16,
    padding: 20,
    paddingBottom: 28,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  title: {
    flex: 1,
  },
  close: {
    width: 44,
  },
});
