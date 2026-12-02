import { Link, useNavigate } from 'react-router';
import { useDishes } from '@/shared/api/use-dishes';
import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { MenuDetails } from '@mangia/contracts/menus';
import { useDeleteMenu } from '../api/use-delete-menu';
import { useUpdateMenu } from '../api/use-update-menu';
import { MenuDetailsFields } from '../components/menu-details-fields';
import { MenuLayoutEditor } from '../components/menu-layout-editor';
import { MenuSaveBar } from '../components/menu-save-bar';
import { useMenuEditor } from '../hooks/use-menu-editor';
import { dishesNotOnMenu } from '../model/draft-layout';
import { MenuSharePanel } from './menu-share-panel';

type Props = { menu: MenuDetails };

export function MenuEditor({ menu }: Props) {
  const t = useT();
  const navigate = useNavigate();
  const dishes = useDishes('dish');
  const editor = useMenuEditor(menu);
  const updateMenu = useUpdateMenu();
  const deleteMenu = useDeleteMenu();
  const allDishes = dishes.data ?? [];
  const dishNames = new Map(allDishes.map((dish) => [dish.id, dish.name]));
  const error = editor.error ?? updateMenu.error ?? deleteMenu.error;

  return (
    <div>
      <Link to="/menus" className="text-sm text-muted hover:text-ink">
        ← {t('menus.title')}
      </Link>
      <div className="mt-3 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-6">
          {error ? <ErrorAlert error={error} /> : null}
          {!error && editor.wasSaved ? <Alert kind="success">{t('menus.saved')}</Alert> : null}
          <MenuDetailsFields
            meta={editor.meta}
            isPublic={menu.isPublic}
            onMetaChange={editor.changeMeta}
            onPublicChange={(isPublic) => {
              updateMenu.mutate({ id: menu.id, changes: { isPublic } });
            }}
          />
          <MenuLayoutEditor
            layout={editor.layout}
            dishNames={dishNames}
            available={dishesNotOnMenu(editor.layout, allDishes)}
            actions={editor.actions}
          />
          <MenuSaveBar
            isDirty={editor.isDirty}
            isSaving={editor.isSaving}
            onSave={editor.save}
            onDelete={() => {
              deleteMenu.mutate(menu.id, {
                onSuccess: () => {
                  void navigate('/menus', { replace: true });
                },
              });
            }}
          />
        </div>
        <aside>
          <MenuSharePanel menu={menu} />
        </aside>
      </div>
    </div>
  );
}
