import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './core/guards';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/catalog').then((m) => m.CatalogPage), title: 'Comptoir — objets choisis' },
  { path: 'produit/:id', loadComponent: () => import('./pages/product-detail').then((m) => m.ProductDetailPage) },
  { path: 'connexion', canActivate: [guestGuard], loadComponent: () => import('./pages/login').then((m) => m.LoginPage), title: 'Connexion — Comptoir' },
  { path: 'inscription', canActivate: [guestGuard], loadComponent: () => import('./pages/register').then((m) => m.RegisterPage), title: 'Créer un compte — Comptoir' },
  { path: 'panier', canActivate: [authGuard], loadComponent: () => import('./pages/cart').then((m) => m.CartPage), title: 'Panier — Comptoir' },
  { path: 'commande', canActivate: [authGuard], loadComponent: () => import('./pages/checkout').then((m) => m.CheckoutPage), title: 'Validation — Comptoir' },
  { path: 'mes-commandes', canActivate: [authGuard], loadComponent: () => import('./pages/orders').then((m) => m.OrdersPage), title: 'Mes commandes — Comptoir' },
  { path: 'mes-commandes/:id', canActivate: [authGuard], loadComponent: () => import('./pages/order-detail').then((m) => m.OrderDetailPage), title: 'Commande — Comptoir' },
  { path: 'profil', canActivate: [authGuard], loadComponent: () => import('./pages/profile').then((m) => m.ProfilePage), title: 'Mon profil — Comptoir' },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/admin-shell').then((m) => m.AdminShell),
    children: [
      { path: '', loadComponent: () => import('./pages/admin/dashboard').then((m) => m.DashboardPage), title: 'Tableau de bord — Comptoir' },
      { path: 'produits', loadComponent: () => import('./pages/admin/products').then((m) => m.AdminProductsPage), title: 'Produits — Comptoir' },
      { path: 'produits/nouveau', loadComponent: () => import('./pages/admin/product-form').then((m) => m.ProductFormPage), title: 'Nouveau produit — Comptoir' },
      { path: 'produits/:id', loadComponent: () => import('./pages/admin/product-form').then((m) => m.ProductFormPage), title: 'Modifier le produit — Comptoir' },
      { path: 'commandes', loadComponent: () => import('./pages/admin/orders').then((m) => m.AdminOrdersPage), title: 'Commandes — Comptoir' },
      { path: 'categories', loadComponent: () => import('./pages/admin/categories').then((m) => m.AdminCategoriesPage), title: 'Catégories — Comptoir' },
    ],
  },
  { path: '**', redirectTo: '' },
];
