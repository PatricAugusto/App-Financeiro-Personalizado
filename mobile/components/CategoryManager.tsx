import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Category, CategoryDraft } from '../financeDatabase';
import { HEX, resolveCategoryColor } from '../theme';
import { CategoryEditorModal } from './CategoryEditorModal';
import { CategoryIcon } from './CategoryIcon';
import { Btn, Panel, SectionTitle, Txt } from './ui';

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
    <View style={styles.page}>
      <SectionTitle
        index="/01"
        title="Categorias"
        hint="Organize os lançamentos por setor de gasto."
      />
      <Btn arrow label="Nova categoria" onPress={() => openEditor(null)} variant="primary" />

      {error ? <Txt color={HEX.alert}>{error}</Txt> : null}
      {categories.map((category) => {
        const color = resolveCategoryColor(category.color);
        return (
          <Panel key={category.id} style={category.archived ? styles.archived : undefined}>
            <View style={styles.row}>
              <View style={[styles.icon, { borderColor: color }]}>
                <CategoryIcon color={color} icon={category.icon} />
              </View>
              <View style={styles.name}>
                <Txt numberOfLines={1} size={13} weight="bold">{category.name}</Txt>
                {category.archived ? (
                  <Txt color={HEX.ash} size={10}>ARQUIVADA</Txt>
                ) : null}
              </View>
              <Btn label="Editar" onPress={() => openEditor(category)} />
            </View>
            <Btn
              disabled={busyCategory === category.id}
              label={busyCategory === category.id
                ? 'Atualizando...'
                : category.archived
                  ? 'Restaurar categoria'
                  : 'Arquivar categoria'}
              onPress={() => void setArchived(category, !category.archived)}
              style={styles.archive}
            />
          </Panel>
        );
      })}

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
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: 10,
    paddingTop: 14,
  },
  archived: {
    opacity: 0.55,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  icon: {
    alignItems: 'center',
    borderWidth: 1,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  name: {
    flex: 1,
    gap: 3,
  },
  archive: {
    marginTop: 10,
    minHeight: 34,
  },
});
