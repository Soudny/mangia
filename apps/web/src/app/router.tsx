import { createBrowserRouter, redirect } from 'react-router';
import { NotFoundPage } from './routes/not-found-page';

const auth = () => import('@/features/auth');
const dishes = () => import('@/features/dishes');
const ingredients = () => import('@/features/ingredients');
const lab = () => import('@/features/lab');
const menus = () => import('@/features/menus');
const plan = () => import('@/features/plan');
const prices = () => import('@/features/prices');

export const router = createBrowserRouter([
  { path: '/m/:slug', lazy: () => menus().then((feature) => ({ Component: feature.PublicMenuPage })) },
  // A recipe its cook shared: readable without an account.
  { path: '/r/:slug', lazy: () => dishes().then((feature) => ({ Component: feature.SharedRecipePage })) },
  { path: '/login', lazy: () => auth().then((feature) => ({ Component: feature.LoginPage })) },
  { path: '/forgot-password', lazy: () => auth().then((feature) => ({ Component: feature.ForgotPasswordPage })) },
  { path: '/reset-password', lazy: () => auth().then((feature) => ({ Component: feature.ResetPasswordPage })) },
  {
    lazy: () => import('./layout/app-shell').then((shell) => ({ Component: shell.AppShell })),
    children: [
      // Let's cook is where the cook starts.
      { index: true, loader: () => redirect('/cook') },
      { path: 'dishes', lazy: () => dishes().then((feature) => ({ Component: feature.DishesPage })) },
      { path: 'dishes/new', lazy: () => dishes().then((feature) => ({ Component: feature.NewDishPage })) },
      { path: 'dishes/:id', lazy: () => dishes().then((feature) => ({ Component: feature.DishPage })) },
      { path: 'ingredients', lazy: () => ingredients().then((feature) => ({ Component: feature.IngredientsPage })) },
      // The lab lives on each dish now (its Lab button).
      { path: 'lab', loader: () => redirect('/dishes') },
      { path: 'lab/:dishId', lazy: () => lab().then((feature) => ({ Component: feature.DishLabPage })) },
      { path: 'menus', lazy: () => menus().then((feature) => ({ Component: feature.MenusPage })) },
      { path: 'menus/:id', lazy: () => menus().then((feature) => ({ Component: feature.MenuPage })) },
      { path: 'orders', lazy: () => menus().then((feature) => ({ Component: feature.OrdersPage })) },
      { path: 'cook', lazy: () => plan().then((feature) => ({ Component: feature.CookPage })) },
      { path: 'plans', lazy: () => plan().then((feature) => ({ Component: feature.CookingPlansPage })) },
      { path: 'plans/:id', lazy: () => plan().then((feature) => ({ Component: feature.CookingPlanPage })) },
      // Cooking plans were shopping plans: keep old links working.
      { path: 'shopping', loader: () => redirect('/plans') },
      { path: 'shopping/:id', loader: ({ params }) => redirect(`/plans/${params.id ?? ''}`) },
      { path: 'prices', lazy: () => prices().then((feature) => ({ Component: feature.PricesPage })) },
      { path: 'stores', lazy: () => prices().then((feature) => ({ Component: feature.StoresPage })) },
    ],
  },
  { path: '*', Component: NotFoundPage },
]);
