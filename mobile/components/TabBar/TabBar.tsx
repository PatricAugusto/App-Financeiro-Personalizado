import { Pressable, View } from 'react-native';
import { HEX } from '../../theme';
import { Icon, type IconName } from '../Icon/Icon';
import { Txt } from '../Txt/Txt';
import { styles } from './TabBar.styles';

export type Page = 'overview' | 'dashboard' | 'categories';

const TABS: { page: Page; label: string; icon: IconName }[] = [
  { page: 'overview', label: 'Painel', icon: 'panel' },
  { page: 'dashboard', label: 'Análise', icon: 'chart' },
  { page: 'categories', label: 'Categorias', icon: 'grid' },
];

export function TabBar({
  activePage,
  onChange,
  onAdd,
}: {
  activePage: Page;
  onChange: (page: Page) => void;
  onAdd: () => void;
}) {
  return (
    <View style={styles.bar}>
      {TABS.map((tab) => {
        const selected = tab.page === activePage;
        const color = selected ? HEX.acid : HEX.ash;
        return (
          <Pressable
            key={tab.page}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(tab.page)}
            style={[styles.tab, selected && styles.tabSelected]}
          >
            <Icon color={color} name={tab.icon} size={22} />
            <Txt color={color} size={9} weight="medium">{tab.label}</Txt>
          </Pressable>
        );
      })}
      <Pressable
        accessibilityLabel="Novo lançamento"
        accessibilityRole="button"
        onPress={onAdd}
        style={({ pressed }) => [styles.add, pressed && styles.pressed]}
      >
        <Icon color={HEX.void} name="plus" size={28} />
      </Pressable>
    </View>
  );
}
