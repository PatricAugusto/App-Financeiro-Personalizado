import { StyleSheet } from 'react-native';
import { HEX } from '../../theme';

export const ACTION_WIDTH = 72;

export const styles = StyleSheet.create({
  action: {
    alignItems: 'center',
    backgroundColor: HEX.alert,
    justifyContent: 'center',
    width: ACTION_WIDTH,
  },
});
