# Comptoir — application e-commerce

Application e-commerce complète : **Spring Boot 3.5 (Java 17)** pour l'API REST, **Angular 21** pour l'interface,
**MySQL/MariaDB (XAMPP)** pour la base de données.

## Fonctionnalités

| Domaine | Fonctionnalités |
|---|---|
| Comptes | Inscription, connexion JWT, déconnexion, profil (téléphone, adresse), rôles CLIENT / ADMIN |
| Catalogue | Catégories, recherche plein texte, filtres prix / disponibilité, tri, pagination, fiche produit avec stock |
| Panier & commande | Ajout / modification / suppression, contrôle du stock, frais de livraison (7 DT, offerts dès 200 DT), validation, historique, suivi, annulation |
| Back-office | Tableau de bord (CA, commandes, alertes stock), CRUD produits, mise à jour du stock, catégories, gestion du statut des commandes |

## Prérequis

- **JDK 17+** et **IntelliJ IDEA** (Maven est intégré à IntelliJ)
- **Node.js 20.19+ ou 22.12+** (`node -v`) — npm est inclus
- **XAMPP** (seul le module **MySQL** est nécessaire)

## Démarrage

### 1. Base de données (XAMPP)
1. Ouvrir le **XAMPP Control Panel** → cliquer **Start** sur **MySQL** (port 3306).
2. C'est tout : la base `comptoir_db` est créée automatiquement au premier lancement du backend.
   Par défaut XAMPP utilise `root` sans mot de passe. Si vous avez défini un mot de passe,
   modifiez `spring.datasource.password` dans `backend/src/main/resources/application.properties`.

### 2. Backend (IntelliJ)
1. IntelliJ → **File › Open** → choisir le dossier `ecommerce`.
2. Clic droit sur `backend/pom.xml` → **Add as Maven Project** (si IntelliJ ne l'a pas détecté).
3. Ouvrir `backend/src/main/java/com/comptoir/shop/ShopApplication.java` → bouton ▶ **Run**.
4. L'API démarre sur http://localhost:8080 et insère les données de démonstration.

Tests unitaires : clic droit sur `backend/src/test/java` → **Run 'All Tests'** (ou `mvn test`).

### 3. Frontend (terminal d'IntelliJ)
```bash
cd frontend
npm install
npm start
```
Ouvrir http://localhost:4200

## Comptes de démonstration

| Rôle | Email | Mot de passe |
|---|---|---|
| Client | client@comptoir.tn | Client1234 |
| Administrateur | admin@comptoir.tn | Admin1234 |

Pour repartir d'une base propre : supprimer la base `comptoir_db` (phpMyAdmin ou `DROP DATABASE comptoir_db;`)
puis relancer le backend.

## API REST (résumé)

| Méthode | URL | Accès |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | public |
| GET/PUT | `/api/auth/me` | connecté |
| GET | `/api/categories`, `/api/products?q=&category=&minPrice=&maxPrice=&inStock=&sort=&page=`, `/api/products/{id}` | public |
| GET/POST/PUT/DELETE | `/api/cart`, `/api/cart/items`, `/api/cart/items/{productId}` | client |
| POST/GET | `/api/orders`, `/api/orders/{id}`, `/api/orders/{id}/cancel` | client |
| GET | `/api/admin/dashboard`, `/api/admin/products/low-stock` | admin |
| POST/PUT/PATCH/DELETE | `/api/admin/products…`, `/api/admin/categories…` | admin |
| GET/PATCH | `/api/admin/orders`, `/api/admin/orders/{id}/status` | admin |

Règles métier : quantité 1 à 10 par article et ≤ stock ; livraison 7,000 DT, offerte si sous-total ≥ 200,000 DT ;
stock décrémenté à la commande et restauré à l'annulation ; statuts
`PENDING → CONFIRMED → SHIPPED → DELIVERED` (annulation possible depuis PENDING/CONFIRMED) ;
un produit est en « stock faible » quand `stock ≤ seuil d'alerte`.

## Structure

```
backend/   Spring Boot : entity, repository, dto, service, controller, security, config, exception
frontend/  Angular : core (services, intercepteur JWT, guards), shared (composants), pages (+ pages/admin)
scripts/   create-git-history.sh : historique Git relié aux clés Jira
```
