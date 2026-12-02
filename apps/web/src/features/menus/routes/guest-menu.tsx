import { useParams } from 'react-router';
import { usePublicMenu } from '../api/use-public-menu';
import { MenuNotAvailable } from '../components/menu-not-available';
import { GuestOrdering } from './guest-ordering';

export function GuestMenu() {
  const { slug = '' } = useParams();
  const menu = usePublicMenu(slug);
  if (menu.isPending) return <div className="min-h-dvh bg-paper" />;
  if (menu.isError) return <MenuNotAvailable />;
  return <GuestOrdering slug={slug} menu={menu.data} />;
}
