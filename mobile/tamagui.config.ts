import { defaultConfig } from '@tamagui/config/v6';
import { createTamagui } from 'tamagui';

const tamaguiConfig = createTamagui({
  ...defaultConfig,
  tokens: {
    ...defaultConfig.tokens,
    color: {
      ...defaultConfig.tokens.color,
      ink: '#11110F',
      panel: '#1C1C19',
      dust: '#88877F',
      chalk: '#F6F4E9',
      acid: '#D5FF36',
      pink: '#FF4FA3',
      orange: '#FF793F',
      blue: '#74D7FF',
      line: '#34342D',
      field: '#292923',
      fieldBorder: '#424139',
    },
  },
});

export default tamaguiConfig;
export type Conf = typeof tamaguiConfig;

declare module 'tamagui' {
  // Tamagui infers app-wide style tokens through this module augmentation.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface TamaguiCustomConfig extends Conf {}
}
