import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { I18nProvider } from './i18n/i18n';
import { ApiError } from './lib/api';
import { NotFoundPage } from './pages/NotFoundPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (count, err) => !(err instanceof ApiError && err.status < 500) && count < 2,
      refetchOnWindowFocus: false,
    },
  },
});

// Every page is lazy so each route only downloads what it needs
// (guests opening /m/<slug> never load the cookbook).
const router = createBrowserRouter([
  { path: '/m/:slug', lazy: async () => ({ Component: (await import('./pages/PublicMenuPage')).PublicMenuPage }) },
  { path: '/login', lazy: async () => ({ Component: (await import('./pages/LoginPage')).LoginPage }) },
  {
    path: '/forgot-password',
    lazy: async () => ({ Component: (await import('./pages/ForgotPasswordPage')).ForgotPasswordPage }),
  },
  {
    path: '/reset-password',
    lazy: async () => ({ Component: (await import('./pages/ResetPasswordPage')).ResetPasswordPage }),
  },
  {
    lazy: async () => ({ Component: (await import('./layout/AppShell')).AppShell }),
    children: [
      { index: true, lazy: async () => ({ Component: (await import('./pages/HomePage')).HomePage }) },
      { path: 'dishes', lazy: async () => ({ Component: (await import('./pages/DishesPage')).DishesPage }) },
      { path: 'dishes/:id', lazy: async () => ({ Component: (await import('./pages/DishPage')).DishPage }) },
      { path: 'ingredients', lazy: async () => ({ Component: (await import('./pages/IngredientsPage')).IngredientsPage }) },
      { path: 'lab', lazy: async () => ({ Component: (await import('./pages/LabPage')).LabPage }) },
      { path: 'lab/:dishId', lazy: async () => ({ Component: (await import('./pages/DishLabPage')).DishLabPage }) },
      { path: 'menus', lazy: async () => ({ Component: (await import('./pages/MenusPage')).MenusPage }) },
      { path: 'menus/:id', lazy: async () => ({ Component: (await import('./pages/MenuPage')).MenuPage }) },
      { path: 'orders', lazy: async () => ({ Component: (await import('./pages/OrdersPage')).OrdersPage }) },
      { path: 'cook', lazy: async () => ({ Component: (await import('./pages/CookPage')).CookPage }) },
      { path: 'pantry', lazy: async () => ({ Component: (await import('./pages/PantryPage')).PantryPage }) },
      { path: 'prices', lazy: async () => ({ Component: (await import('./pages/PricesPage')).PricesPage }) },
      { path: 'stores', lazy: async () => ({ Component: (await import('./pages/StoresPage')).StoresPage }) },
    ],
  },
  { path: '*', Component: NotFoundPage },
]);

export function App() {
  return (
    <I18nProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </I18nProvider>
  );
}
