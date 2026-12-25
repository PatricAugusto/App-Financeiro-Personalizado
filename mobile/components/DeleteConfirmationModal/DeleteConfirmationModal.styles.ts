import { StyleSheet } from 'react-native';
import { HEX } from '../../theme';

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: 'rgba(10,11,10,0.88)',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  flex: {
    flex: 1,
  },
  card: {
    backgroundColor: HEX.panel,
    borderColor: HEX.alert,
    borderWidth: 1,
    gap: 14,
    padding: 20,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
});
