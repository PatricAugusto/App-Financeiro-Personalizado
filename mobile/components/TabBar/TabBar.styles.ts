import { StyleSheet } from 'react-native';
import { HEX } from '../../theme';

export const styles = StyleSheet.create({
  bar: {
    alignItems: 'center',
    backgroundColor: HEX.panel,
    borderTopColor: HEX.line,
    borderTopWidth: 1,
    flexDirection: 'row',
    paddingRight: 12,
  },
  tab: {
    alignItems: 'center',
    borderTopColor: 'transparent',
    borderTopWidth: 2,
    flex: 1,
    gap: 4,
    paddingVertical: 10,
  },
  tabSelected: {
    borderTopColor: HEX.acid,
  },
  add: {
    alignItems: 'center',
    backgroundColor: HEX.acid,
    height: 52,
    justifyContent: 'center',
    marginLeft: 8,
    width: 64,
  },
  pressed: {
    opacity: 0.65,
  },
});
