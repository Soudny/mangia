import { useCopyLink } from '@/shared/hooks/use-copy-link';
import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { Modal } from '@/shared/ui/modal';
import type { DishDetails } from '@mangia/contracts/dishes';
import { useSetDishSharing } from '../api/use-set-dish-sharing';
import { ShareRecipeFields } from '../components/share-recipe-fields';
import { sharedRecipeUrl } from '../model/share-link';

type Props = { dish: DishDetails; onClose: () => void };

/** Makes a recipe public, or private again, and gives its link. */
export function DishShareDialog({ dish, onClose }: Props) {
  const t = useT();
  const sharing = useSetDishSharing(dish.id);
  const url = dish.sharing.slug ? sharedRecipeUrl(dish.sharing.slug) : null;
  const link = useCopyLink(url ?? '');
  return (
    <Modal title={t('share.title')} onClose={onClose}>
      <ShareRecipeFields
        isPublic={dish.sharing.isPublic}
        url={url}
        isBusy={sharing.isPending}
        isCopied={link.isCopied}
        onToggle={(isPublic) => {
          sharing.mutate(isPublic);
        }}
        onCopy={link.copy}
      />
      <ErrorAlert error={sharing.error} />
    </Modal>
  );
}
