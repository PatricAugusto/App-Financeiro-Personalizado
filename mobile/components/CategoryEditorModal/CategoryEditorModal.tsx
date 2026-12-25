import { useState } from 'react';
import { Pressable, View } from 'react-native';
import type { Category, CategoryDraft } from '../../financeDatabase';
import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  HEX,
  resolveCategoryColor,
  resolveCategoryIcon,
} from '../../theme';
import { BottomSheet } from '../BottomSheet/BottomSheet';
import { Btn } from '../Btn/Btn';
import { CategoryIcon } from '../CategoryIcon/CategoryIcon';
import { Field } from '../Field/Field';
import { Txt } from '../Txt/Txt';
import { styles } from './CategoryEditorModal.styles';

export function CategoryEditorModal({
  visible,
  category,
  onClose,
  onSubmit,
  onSetArchived,
  onSaved,
}: {
  visible: boolean;
  category: Category | null;
  onClose: () => void;
  onSubmit: (draft: CategoryDraft, id?: number) => Promise<void>;
  onSetArchived: (category: Category, archived: boolean) => Promise<void>;
  onSaved: () => void;
}) {
  const [name, setName] = useState(category?.name ?? '');
  const [icon, setIcon] = useState<string>(
    category ? resolveCategoryIcon(category.icon) : CATEGORY_ICONS[0],
  );
  const [color, setColor] = useState(
    category ? resolveCategoryColor(category.color) : CATEGORY_COLORS[0],
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function run(action: () => Promise<void>, fallback: string) {
    setSaving(true);
    setError('');
    try {
      await action();
      onClose();
      onSaved();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : fallback);
    } finally {
      setSaving(false);
    }
  }

  return (
    <BottomSheet
      busy={saving}
      onClose={() => {
        if (!saving) {
          onClose();
        }
      }}
      title={category ? 'Editar categoria' : 'Nova categoria'}
      visible={visible}
    >
      <Field
        accessibilityLabel="Nome da categoria"
        autoCapitalize="words"
        maxLength={40}
        onChangeText={setName}
        placeholder="Nome"
        value={name}
      />

      <View style={styles.options}>
        {CATEGORY_ICONS.map((item) => (
          <Pressable
            key={item}
            accessibilityLabel={`Ícone ${item}`}
            accessibilityRole="button"
            accessibilityState={{ selected: icon === item }}
            onPress={() => setIcon(item)}
            style={[styles.icon, icon === item && { backgroundColor: color, borderColor: color }]}
          >
            <CategoryIcon color={icon === item ? HEX.void : HEX.bone} icon={item} />
          </Pressable>
        ))}
      </View>

      <View style={styles.options}>
        {CATEGORY_COLORS.map((item) => (
          <Pressable
            key={item}
            accessibilityLabel={`Cor ${item}`}
            accessibilityRole="button"
            accessibilityState={{ selected: color === item }}
            onPress={() => setColor(item)}
            style={[styles.swatch, color === item && styles.swatchSelected]}
          >
            <View style={[styles.swatchColor, { backgroundColor: item }]} />
          </Pressable>
        ))}
      </View>

      {error ? <Txt color={HEX.alert}>{error}</Txt> : null}
      <Btn
        arrow
        disabled={saving}
        label={saving ? 'Salvando...' : 'Salvar'}
        onPress={() => void run(
          () => onSubmit({ name, icon, color }, category?.id),
          'Não foi possível salvar a categoria.',
        )}
        variant="primary"
      />
      {category ? (
        <Btn
          disabled={saving}
          label={category.archived ? 'Restaurar' : 'Arquivar'}
          onPress={() => void run(
            () => onSetArchived(category, !category.archived),
            'Não foi possível atualizar a categoria.',
          )}
        />
      ) : null}
    </BottomSheet>
  );
}
