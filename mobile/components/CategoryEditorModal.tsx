import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet } from 'react-native';
import { Button, Input, Text, XStack, YStack } from 'tamagui';
import type { Category, CategoryDraft } from '../financeDatabase';
import { CATEGORY_COLORS, CATEGORY_ICONS, COLORS } from '../theme';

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
  const [icon, setIcon] = useState(category?.icon ?? CATEGORY_ICONS[0]);
  const [color, setColor] = useState(category?.color ?? CATEGORY_COLORS[0]);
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
        <YStack
          backgroundColor={COLORS.surface}
          borderColor={COLORS.line}
          borderWidth={1}
          gap={16}
          p={20}
          pb={28}
          style={styles.form}
        >
          <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
            <YStack>
              <Text color={COLORS.lime} fontSize={11} fontWeight="900" letterSpacing={1.4}>
                PERSONALIZE SUAS CATEGORIAS
              </Text>
              <Text color={COLORS.white} fontSize={23} fontWeight="900">
                {category ? 'Editar categoria' : 'Nova categoria'}
              </Text>
            </YStack>
            <Button
              backgroundColor={COLORS.line}
              color={COLORS.white}
              disabled={saving}
              h={40}
              onPress={close}
              rounded={20}
              w={40}
            >
              ×
            </Button>
          </XStack>

          <YStack gap={8}>
            <FieldLabel>NOME</FieldLabel>
            <Input
              autoCapitalize="words"
              backgroundColor={COLORS.field}
              borderColor={COLORS.fieldBorder}
              color={COLORS.white}
              maxLength={40}
              onChangeText={setName}
              placeholder="Ex.: Saúde"
              value={name}
            />
          </YStack>

          <YStack gap={8}>
            <FieldLabel>ÍCONE</FieldLabel>
            <XStack flexWrap="wrap" gap={8} style={{ flexDirection: 'row' }}>
              {CATEGORY_ICONS.map((item) => (
                <Button
                  key={item}
                  accessibilityLabel={`Ícone ${item}`}
                  backgroundColor={COLORS.field}
                  borderColor={COLORS.fieldBorder}
                  borderWidth={1}
                  color={COLORS.white}
                  fontSize={18}
                  h={42}
                  onPress={() => setIcon(item)}
                  rounded={12}
                  style={icon === item ? { backgroundColor: color, borderColor: color } : undefined}
                  w={42}
                >
                  {item}
                </Button>
              ))}
            </XStack>
          </YStack>

          <YStack gap={8}>
            <FieldLabel>COR</FieldLabel>
            <XStack flexWrap="wrap" gap={10} style={{ flexDirection: 'row' }}>
              {CATEGORY_COLORS.map((item) => (
                <Button
                  key={item}
                  accessibilityLabel={`Cor ${item}`}
                  backgroundColor={COLORS.field}
                  borderColor={COLORS.fieldBorder}
                  borderWidth={color === item ? 3 : 1}
                  h={34}
                  onPress={() => setColor(item)}
                  rounded={18}
                  style={{ backgroundColor: item }}
                  w={34}
                />
              ))}
            </XStack>
          </YStack>

          {error ? <Text color={COLORS.pink} fontSize={13}>{error}</Text> : null}
          <Button
            backgroundColor={COLORS.orange}
            color={COLORS.background}
            disabled={saving}
            fontSize={13}
            fontWeight="900"
            h={48}
            onPress={() => void save()}
            rounded={14}
          >
            {saving ? 'SALVANDO...' : 'SALVAR CATEGORIA'}
          </Button>
        </YStack>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function FieldLabel({ children }: { children: string }) {
  return (
    <Text color={COLORS.muted} fontSize={11} fontWeight="800" letterSpacing={1}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(20,32,28,0.88)',
  },
  backdropPressable: {
    flex: 1,
  },
  form: {
    flexShrink: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
});
