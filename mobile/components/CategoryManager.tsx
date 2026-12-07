import { useState } from 'react';
import { Button, Card, Text, XStack, YStack } from 'tamagui';
import type { Category, CategoryDraft } from '../financeDatabase';
import { COLORS } from '../theme';
import { CategoryEditorModal } from './CategoryEditorModal';

export function CategoryManager({
  categories,
  onSaveCategory,
  onSetArchived,
  onRefresh,
}: {
  categories: Category[];
  onSaveCategory: (draft: CategoryDraft, id?: number) => Promise<void>;
  onSetArchived: (category: Category, archived: boolean) => Promise<void>;
  onRefresh: () => Promise<void>;
}) {
  const [editorVisible, setEditorVisible] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null);
  const [busyCategory, setBusyCategory] = useState<number | null>(null);
  const [error, setError] = useState('');

  function openEditor(category: Category | null) {
    setCategoryToEdit(category);
    setEditorVisible(true);
    setError('');
  }

  function closeEditor() {
    setEditorVisible(false);
    setCategoryToEdit(null);
  }

  async function setArchived(category: Category, archived: boolean) {
    setBusyCategory(category.id);
    setError('');
    try {
      await onSetArchived(category, archived);
      await onRefresh();
    } catch (archiveError) {
      setError(
        archiveError instanceof Error
          ? archiveError.message
          : 'Não foi possível atualizar a categoria.',
      );
    } finally {
      setBusyCategory(null);
    }
  }

  return (
    <YStack gap={14} mt={20}>
      <YStack gap={4}>
        <Text color={COLORS.white} fontSize={22} fontWeight="900">
          CATEGORIAS
        </Text>
        <Text color={COLORS.muted} fontSize={12}>
          Organize os registros da sua jornada por categoria.
        </Text>
      </YStack>

      <Button
        backgroundColor={COLORS.orange}
        color={COLORS.white}
        fontWeight="900"
        h={46}
        onPress={() => openEditor(null)}
        rounded={14}
        w="100%"
      >
        + NOVA CATEGORIA
      </Button>

      {error ? <Text color={COLORS.pink} fontSize={13}>{error}</Text> : null}
      {categories.map((category) => (
        <Card
          key={category.id}
          backgroundColor={COLORS.surface}
          borderColor={COLORS.line}
          borderWidth={1}
          p={14}
          rounded={16}
          opacity={category.archived ? 0.65 : 1}
        >
          <XStack items="center" gap={10} style={{ flexDirection: 'row' }}>
            <Text
              fontSize={20}
              p={8}
              rounded={12}
              style={{
                backgroundColor: `${category.color}30`,
                color: category.color,
              }}
            >
              {category.icon}
            </Text>
            <YStack flex={1} gap={3}>
              <Text color={COLORS.white} fontSize={14} fontWeight="900" numberOfLines={1}>
                {category.name}
              </Text>
              {category.archived ? (
                <Text color={COLORS.muted} fontSize={10}>ARQUIVADA</Text>
              ) : null}
            </YStack>
            <Button
              backgroundColor={COLORS.field}
              color={COLORS.white}
              fontSize={10}
              fontWeight="800"
              h={36}
              onPress={() => openEditor(category)}
              rounded={10}
            >
              EDITAR
            </Button>
          </XStack>
          <Button
            backgroundColor={category.archived ? COLORS.blue : COLORS.line}
            color={category.archived ? COLORS.background : COLORS.white}
            disabled={busyCategory === category.id}
            fontSize={10}
            fontWeight="900"
            h={34}
            mt={10}
            onPress={() => void setArchived(category, !category.archived)}
            rounded={10}
          >
            {busyCategory === category.id
              ? 'ATUALIZANDO...'
              : category.archived
                ? 'RESTAURAR CATEGORIA'
                : 'ARQUIVAR CATEGORIA'}
          </Button>
        </Card>
      ))}

      {editorVisible ? (
        <CategoryEditorModal
          visible
          category={categoryToEdit}
          onClose={closeEditor}
          onSubmit={onSaveCategory}
          onSaved={() => {
            void onRefresh().catch((refreshError: unknown) => {
              setError(
                refreshError instanceof Error
                  ? `Categoria salva, mas a interface não pôde ser atualizada: ${refreshError.message}`
                  : 'Categoria salva, mas a interface não pôde ser atualizada.',
              );
            });
          }}
        />
      ) : null}
    </YStack>
  );
}
