import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { MenuListItem } from '@mangia/contracts/menus';
import { api } from './api-client';
import { menuKeys } from './query-keys';

export const useMenus = () => useQuery({ queryKey: menuKeys.list(), queryFn: () => api.get('/menus', z.array(MenuListItem)) });
