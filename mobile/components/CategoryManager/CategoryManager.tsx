import { useState } from 'react';
import { View } from 'react-native';
import type { Category, CategoryDraft } from '../../financeDatabase';
import { HEX, resolveCategoryColor } from '../../theme';
import { CategoryEditorModal } from '../CategoryEditorModal/CategoryEditorModal';
import { CategoryIcon } from '../CategoryIcon/CategoryIcon';
import { CategoryTile } from '../CategoryTile/CategoryTile';
import { Icon } from '../Icon/Icon';
import { Txt } from '../Txt/Txt';
import { styles } from './CategoryManager.styles';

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

  function refresh() {
    void onRefresh().catch((refreshError: unknown) => {
      setError(
        refreshError instanceof Error
          ? `Categoria salva, mas a interface não pôde ser atualizada: ${refreshError.message}`
          : 'Categoria salva, mas a interface não pôde ser atualizada.',
      );
    });
  }

  return (
    <View style={styles.page}>
      {error ? <Txt color={HEX.alert}>{error}</Txt> : null}
      <View style={styles.grid}>
        {categories.map((category) => {
          const color = resolveCategoryColor(category.color);
          return (
            <CategoryTile
              key={category.id}
              color={color}
              faded={category.archived}
              icon={<CategoryIcon color={color} icon={category.icon} size={30} />}
              label={category.name}
              onPress={() => openEditor(category)}
            />
          );
        })}
        <CategoryTile
          color={HEX.acid}
          icon={<Icon color={HEX.acid} name="plus" size={30} />}
          label="Nova"
          onPress={() => openEditor(null)}
        />
      </View>

      {editorVisible ? (
        <CategoryEditorModal
          visible
          category={categoryToEdit}
          onClose={closeEditor}
          onSaved={refresh}
          onSetArchived={onSetArchived}
          onSubmit={onSaveCategory}
        />
      ) : null}
    </View>
  );
}
