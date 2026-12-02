import { useParams } from 'react-router';
import { QueryState } from '@/shared/ui/query-state';
import { useMenu } from '../api/use-menu';
import { MenuEditor } from './menu-editor';

export function MenuPage() {
  const menu = useMenu(Number(useParams().id));
  return <QueryState query={menu}>{(details) => <MenuEditor menu={details} />}</QueryState>;
}
