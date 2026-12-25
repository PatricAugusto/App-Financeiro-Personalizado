import { StyleSheet } from 'react-native';
import { HEX } from '../../theme';

export const BAR_AREA_HEIGHT = 120;

export const styles = StyleSheet.create({
  wrapper: {
    gap: 14,
  },
  legend: {
    flexDirection: 'row',
    gap: 12,
  },
  series: {
    flex: 1,
    gap: 4,
  },
  seriesName: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  swatch: {
    height: 8,
    width: 8,
  },
  columns: {
    flexDirection: 'row',
  },
  column: {
    flex: 1,
    paddingTop: 6,
  },
  columnActive: {
    backgroundColor: HEX.raised,
  },
  bars: {
    alignItems: 'flex-end',
    borderBottomColor: HEX.line,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 2,
    height: BAR_AREA_HEIGHT,
    justifyContent: 'center',
  },
  bar: {
    width: 12,
  },
  month: {
    paddingVertical: 6,
    textAlign: 'center',
  },
});
