#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# Cree un historique Git dont chaque commit / branche porte la cle Jira de la
# User Story correspondante (tracabilite Jira <-> Git).
#
# A lancer UNE SEULE FOIS, depuis la racine du projet, dans Git Bash :
#     bash scripts/create-git-history.sh
#
# Verifiez d'abord que les cles ci-dessous correspondent a VOS stories Jira.
# ---------------------------------------------------------------------------
set -euo pipefail

KEY="ECOM"          # cle du projet Jira
S1="$KEY-5"         # Inscription client
S2="$KEY-6"         # Connexion / deconnexion et profil
S3="$KEY-7"         # Parcourir le catalogue par categorie
S4="$KEY-8"         # Rechercher, filtrer et trier
S5="$KEY-9"         # Fiche produit et disponibilite
S6="$KEY-10"        # Ajouter au panier
S7="$KEY-11"        # Gerer le panier et les frais de livraison
S8="$KEY-12"        # Passer une commande
S9="$KEY-13"        # Suivre et annuler mes commandes
S10="$KEY-14"       # Gerer les produits et categories
S11="$KEY-15"       # Surveiller le stock faible
S12="$KEY-16"       # Gerer le statut des commandes

cd "$(dirname "$0")/.."

B=backend/src/main/java/com/comptoir/shop
T=backend/src/test/java/com/comptoir/shop/service
F=frontend/src/app

git checkout -q main
git add .gitignore README.md scripts
git commit -m "Initialisation du depot : README et configuration Git"

feature () { # feature <branche> <message> <fichiers...>
  local branch="$1" msg="$2"; shift 2
  git checkout -q -b "$branch"
  git add -- "$@"
  git commit -q -m "$msg"
  git checkout -q main
  git merge -q --no-ff "$branch" -m "Merge branch '$branch' ($(echo "$msg" | grep -o "$KEY-[0-9]*" | paste -sd' ' -))"
  echo "  ✔ $branch"
}

feature "feature/$S1-comptes" \
"$S1 $S2 Comptes : inscription, connexion JWT, profil et roles

- API /api/auth (register, login, me) avec validation et BCrypt
- Securite Spring (JWT stateless, CORS, roles CLIENT/ADMIN)
- Pages Angular connexion, inscription, profil + intercepteur et guards" \
  backend/pom.xml backend/src/main/resources/application.properties \
  $B/ShopApplication.java $B/entity/User.java $B/entity/Role.java $B/repository/UserRepository.java \
  $B/security $B/config/SecurityConfig.java $B/dto/AuthDtos.java $B/service/UserService.java \
  $B/controller/AuthController.java $B/exception \
  frontend/package.json frontend/package-lock.json frontend/angular.json frontend/tsconfig.json \
  frontend/tsconfig.app.json frontend/.editorconfig frontend/.gitignore frontend/.prettierrc frontend/.vscode \
  frontend/public frontend/src/index.html frontend/src/main.ts frontend/src/styles.css \
  $F/app.ts $F/app.html $F/app.css $F/app.config.ts $F/app.routes.ts \
  $F/core/api.ts $F/core/auth.service.ts $F/core/auth.interceptor.ts $F/core/guards.ts $F/core/models.ts \
  $F/core/toast.service.ts $F/shared/toasts.ts \
  $F/pages/login.ts $F/pages/register.ts $F/pages/profile.ts $F/pages/auth.css

feature "feature/$S3-catalogue" \
"$S3 $S4 $S5 Catalogue : categories, recherche, filtres, tri et fiche produit

- Entites Category/Product, recherche multi-criteres paginee
- Donnees de demonstration (18 produits, 5 categories)
- Pages catalogue et fiche produit avec indicateur de stock" \
  $B/entity/Category.java $B/entity/Product.java $B/repository/CategoryRepository.java \
  $B/repository/ProductRepository.java $B/dto/CatalogDtos.java $B/dto/PageResponse.java \
  $B/service/CategoryService.java $B/service/ProductService.java $B/controller/CatalogController.java \
  $B/config/DataSeeder.java \
  $F/core/shop.service.ts $F/shared/price.pipe.ts $F/shared/product-visual.ts \
  $F/pages/catalog.ts $F/pages/catalog.html $F/pages/catalog.css $F/pages/product-detail.ts

feature "feature/$S6-panier" \
"$S6 $S7 Panier : ajout, quantites, controle du stock et frais de livraison

- Regles : quantite 1 a 10 et <= stock, livraison offerte des 200 DT
- Tests unitaires CartRulesTest et PricingPolicyTest" \
  $B/entity/CartItem.java $B/repository/CartItemRepository.java $B/dto/CartDtos.java \
  $B/service/CartService.java $B/service/PricingPolicy.java $B/controller/CartController.java \
  $T/CartRulesTest.java $T/PricingPolicyTest.java \
  $F/core/cart.service.ts $F/pages/cart.ts $F/pages/add-to-cart.ts

feature "feature/$S8-commande" \
"$S8 $S9 Commande : validation, decrement du stock, historique et annulation

- Cycle de vie PENDING > CONFIRMED > SHIPPED > DELIVERED / CANCELLED
- Annulation client (commande en attente) avec restauration du stock" \
  $B/entity/Order.java $B/entity/OrderItem.java $B/entity/OrderStatus.java \
  $B/repository/OrderRepository.java $B/dto/OrderDtos.java $B/service/OrderService.java \
  $B/controller/OrderController.java $T/OrderStatusTest.java \
  $F/pages/checkout.ts $F/pages/orders.ts $F/pages/order-detail.ts $F/shared/status-badge.ts

feature "feature/$S10-back-office" \
"$S10 $S11 $S12 Back-office : produits, stock, alertes, commandes et tableau de bord

- CRUD produits / categories, mise a jour rapide du stock, archivage
- Alertes stock faible (stock <= seuil) et indicateurs
- Changement de statut des commandes avec transitions controlees" \
  $B/controller/AdminController.java $B/service/DashboardService.java $B/dto/DashboardDto.java \
  $F/core/admin.service.ts $F/pages/admin

# Securite : tout fichier restant est ajoute dans un dernier commit
if [ -n "$(git status --porcelain)" ]; then
  git add -A && git commit -q -m "$KEY-4 Fichiers complementaires du projet"
fi

echo
git log --oneline --graph --all | head -30
echo
echo "Historique cree. Ajoutez votre depot distant puis poussez :"
echo "  git remote add origin https://github.com/<vous>/comptoir-ecommerce.git"
echo "  git push -u origin main --all"
