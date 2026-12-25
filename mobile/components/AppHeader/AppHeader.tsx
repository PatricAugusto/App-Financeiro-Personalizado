import { View } from 'react-native';
import type { Summary } from '../../financeDatabase';
import { HEX } from '../../theme';
import { Btn } from '../Btn/Btn';
import { Icon } from '../Icon/Icon';
import { LootMark } from '../LootMark/LootMark';
import { SegmentBar } from '../SegmentBar/SegmentBar';
import { Txt } from '../Txt/Txt';
import { styles } from './AppHeader.styles';

export function AppHeader({
  summary,
  showFinancialValues,
  onToggleValues,
  onOpenBackup,
}: {
  summary: Summary;
  showFinancialValues: boolean;
  onToggleValues: () => void;
  onOpenBackup: () => void;
}) {
  return (
    <View style={styles.header}>
      <LootMark size={36} />
      <View
        accessibilityLabel={`Nível de acesso ${summary.level}, ${summary.xp} bits`}
        accessible
        style={styles.level}
      >
        <View style={styles.levelRow}>
          <Txt size={17} weight="bold">LOOT_</Txt>
          <Txt color={HEX.acid} size={11} weight="bold">
            LV.{String(summary.level).padStart(2, '0')}
          </Txt>
        </View>
        <SegmentBar percentage={(summary.xpIntoLevel / summary.xpToNextLevel) * 100} />
      </View>
      <Btn
        accessibilityLabel="Backup dos dados"
        icon={<Icon color={HEX.bone} name="backup" />}
        onPress={onOpenBackup}
        style={styles.toggle}
      />
      <Btn
        accessibilityLabel={
          showFinancialValues ? 'Ocultar valores financeiros' : 'Mostrar valores financeiros'
        }
        icon={<Icon color={HEX.bone} name={showFinancialValues ? 'eye' : 'eyeOff'} />}
        onPress={onToggleValues}
        style={styles.toggle}
      />
    </View>
  );
}
