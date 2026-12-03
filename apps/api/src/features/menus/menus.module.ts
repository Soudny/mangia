import { Module } from '@nestjs/common';
import { CreateMenuHandler } from './commands/create-menu/create-menu.handler.js';
import { DeleteMenuHandler } from './commands/delete-menu/delete-menu.handler.js';
import { PlaceGuestOrderHandler } from './commands/place-guest-order/place-guest-order.handler.js';
import { RegenerateMenuLinkHandler } from './commands/regenerate-menu-link/regenerate-menu-link.handler.js';
import { SaveMenuDishesHandler } from './commands/save-menu-dishes/save-menu-dishes.handler.js';
import { SetOrderStatusHandler } from './commands/set-order-status/set-order-status.handler.js';
import { UpdateMenuHandler } from './commands/update-menu/update-menu.handler.js';
import { MenuDishesReader } from './menu-dishes.reader.js';
import { MenusController } from './menus.controller.js';
import { MenusRepository } from './menus.repository.js';
import { OrderThrottle } from './order-throttle.js';
import { OrdersController } from './orders.controller.js';
import { OrdersRepository } from './orders.repository.js';
import { PublicMenusController } from './public-menus.controller.js';
import { CountNewOrdersHandler } from './queries/count-new-orders/count-new-orders.handler.js';
import { GetMenuHandler } from './queries/get-menu/get-menu.handler.js';
import { GetPublicMenuHandler } from './queries/get-public-menu/get-public-menu.handler.js';
import { ListMenusHandler } from './queries/list-menus/list-menus.handler.js';
import { ListOrdersHandler } from './queries/list-orders/list-orders.handler.js';

@Module({
  controllers: [MenusController, OrdersController, PublicMenusController],
  providers: [
    MenusRepository,
    OrdersRepository,
    MenuDishesReader,
    OrderThrottle,
    ListMenusHandler,
    GetMenuHandler,
    GetPublicMenuHandler,
    ListOrdersHandler,
    CountNewOrdersHandler,
    CreateMenuHandler,
    UpdateMenuHandler,
    DeleteMenuHandler,
    RegenerateMenuLinkHandler,
    SaveMenuDishesHandler,
    PlaceGuestOrderHandler,
    SetOrderStatusHandler,
  ],
})
export class MenusModule {}
