import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { Category, CategoryDraft } from '../financeDatabase';
import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  HEX,
  resolveCategoryColor,
  resolveCategoryIcon,
} from '../theme';
import { CategoryIcon } from './CategoryIcon';
import { Btn, Field, FieldLabel, Txt } from './ui';

export function CategoryEditorModal({
  visible,
  category,
  onClose,
  onSubmit,
  onSaved,
}: {
  visible: boolean;
  category: Category | null;
  onClose: () => void;
  onSubmit: (draft: CategoryDraft, id?: number) => Promise<void>;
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

  async function save() {
    setSaving(true);
    setError('');
    try {
      await onSubmit({ name, icon, color }, category?.id);
      onClose();
      onSaved();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível salvar a categoria.',
      );
    } finally {
      setSaving(false);
    }
  }

  function close() {
    if (!saving) {
      onClose();
    }
  }

  return (
    <Modal animationType="slide" onRequestClose={close} transparent visible={visible}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fechar edição de categoria"
          onPress={close}
          style={styles.backdropPressable}
        />
        <View style={styles.form}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
              <Txt size={20} weight="bold" style={styles.flex}>
                {category ? 'Editar categoria' : 'Nova categoria'}
              </Txt>
              <Btn
                accessibilityLabel="Fechar"
                disabled={saving}
                label="×"
                onPress={close}
                style={styles.close}
              />
            </View>

            <View style={styles.group}>
              <FieldLabel>Nome</FieldLabel>
              <Field
                autoCapitalize="words"
                maxLength={40}
                onChangeText={setName}
                placeholder="Ex.: Saúde"
                value={name}
              />
            </View>

            <View style={styles.group}>
              <FieldLabel>Ícone</FieldLabel>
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
            </View>

            <View style={styles.group}>
              <FieldLabel>Cor</FieldLabel>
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
            </View>

            {error ? <Txt color={HEX.alert}>{error}</Txt> : null}
            <Btn
              arrow
              disabled={saving}
              label={saving ? 'Salvando...' : 'Salvar categoria'}
              onPress={() => void save()}
              variant="primary"
            />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(10,11,10,0.88)',
  },
  backdropPressable: {
    flex: 1,
  },
  form: {
    backgroundColor: HEX.panel,
    borderTopColor: HEX.acid,
    borderTopWidth: 2,
    flexShrink: 1,
    maxHeight: '92%',
  },
  content: {
    gap: 16,
    padding: 20,
    paddingBottom: 28,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  flex: {
    flex: 1,
  },
  close: {
    width: 44,
  },
  group: {
    gap: 8,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  icon: {
    alignItems: 'center',
    borderColor: HEX.line,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  swatch: {
    borderColor: 'transparent',
    borderWidth: 2,
    height: 38,
    padding: 3,
    width: 38,
  },
  swatchSelected: {
    borderColor: HEX.bone,
  },
  swatchColor: {
    flex: 1,
  },
});
