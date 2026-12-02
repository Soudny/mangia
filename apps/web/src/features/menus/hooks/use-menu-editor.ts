import { useState } from 'react';
import type { MenuDetails } from '@mangia/contracts/menus';
import { useSaveMenuLayout } from '../api/use-save-menu-layout';
import { useUpdateMenu } from '../api/use-update-menu';
import { toDraftLayout, toSaveLayoutCommand, type DraftLayout } from '../model/draft-layout';
import { bindLayoutActions } from '../model/layout-actions';

export type MenuMeta = { name: string; description: string };

export function useMenuEditor(menu: MenuDetails) {
  const updateMenu = useUpdateMenu();
  const saveLayout = useSaveMenuLayout();
  const [editedLayout, setEditedLayout] = useState<DraftLayout | null>(null);
  const [editedMeta, setEditedMeta] = useState<MenuMeta | null>(null);
  const [wasSaved, setWasSaved] = useState(false);
  const layout = editedLayout ?? toDraftLayout(menu);
  const meta = editedMeta ?? { name: menu.name, description: menu.description ?? '' };

  const changeLayout = (next: DraftLayout) => {
    setEditedLayout(next);
    setWasSaved(false);
    updateMenu.reset();
    saveLayout.reset();
  };

  const finishSaving = () => {
    setEditedLayout(null);
    setEditedMeta(null);
    setWasSaved(true);
  };

  const save = () => {
    setWasSaved(false);
    updateMenu.mutate(
      { id: menu.id, changes: { name: meta.name.trim() || menu.name, description: meta.description } },
      {
        onSuccess: () => {
          saveLayout.mutate({ id: menu.id, layout: toSaveLayoutCommand(layout) }, { onSuccess: finishSaving });
        },
      },
    );
  };

  return {
    layout,
    meta,
    actions: bindLayoutActions(layout, changeLayout),
    changeMeta: setEditedMeta,
    save,
    isDirty: editedLayout !== null || editedMeta !== null,
    isSaving: updateMenu.isPending || saveLayout.isPending,
    wasSaved,
    error: updateMenu.error ?? saveLayout.error,
  };
}
