import { defaultConfig } from '@tamagui/config/v6';
import { createTamagui } from 'tamagui';

const tamaguiConfig = createTamagui(defaultConfig);

export default tamaguiConfig;
export type Conf = typeof tamaguiConfig;

declare module 'tamagui' {
  // Tamagui infers app-wide style tokens through this module augmentation.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface TamaguiCustomConfig extends Conf {}
}
