import { defaultConfig } from '@tamagui/config/v6';
import { createTamagui } from 'tamagui';

const tamaguiConfig = createTamagui({
  ...defaultConfig,
  tokens: {
    ...defaultConfig.tokens,
    color: {
      ...defaultConfig.tokens.color,
      ink: '#14201C',
      panel: '#2B2119',
      dust: '#EADBB8',
      chalk: '#EADBB8',
      acid: '#6FA84B',
      pink: '#B8343E',
      orange: '#E8833A',
      blue: '#5FC3C8',
      gold: '#D9B35C',
      arcane: '#7A5AA6',
      line: '#2F4A36',
      field: '#2F4A36',
      fieldBorder: '#2F4A36',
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
