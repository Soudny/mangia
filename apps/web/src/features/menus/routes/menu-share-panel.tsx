import { useCopyLink } from '@/shared/hooks/use-copy-link';
import type { MenuDetails } from '@mangia/contracts/menus';
import { useRegenerateMenuLink } from '../api/use-regenerate-menu-link';
import { SharePanel } from '../components/share-panel';
import { useQrCode } from '../hooks/use-qr-code';
import { publicMenuUrl } from '../model/share-link';

type Props = { menu: MenuDetails };

export function MenuSharePanel({ menu }: Props) {
  const url = publicMenuUrl(menu.publicSlug);
  const qr = useQrCode(url, menu.name);
  const link = useCopyLink(url);
  const regenerateLink = useRegenerateMenuLink();
  return (
    <SharePanel
      url={url}
      svg={qr.svg}
      isPublic={menu.isPublic}
      isCopied={link.isCopied}
      onCopy={link.copy}
      onDownload={qr.download}
      onNewLink={() => {
        regenerateLink.mutate(menu.id);
      }}
    />
  );
}
