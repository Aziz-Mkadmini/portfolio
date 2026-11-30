# PERLÉ — mettre les réservations en ligne

Tant que `config.js` est vide, le site et l'admin tournent en **mode démo** : tout marche, mais les
réservations restent dans le navigateur de l'ordinateur où elles ont été faites. Pour recevoir les
vraies demandes des clientes, il faut une base Supabase (gratuite). Comptez 10 minutes.

## 1. Créer la base

1. Allez sur **supabase.com**, créez un compte puis **New project**
   (nom : `perle`, région : *Europe (Frankfurt)* ou *Paris*, choisissez un mot de passe de base et gardez-le).
2. Quand le projet est prêt : menu **SQL Editor** → **New query**.
3. Ouvrez le fichier `supabase.sql`, copiez **tout** son contenu, collez-le, cliquez **Run**.
   Le message doit être *Success. No rows returned*.

## 2. Créer le compte admin et fermer les inscriptions

> Important : sans cette étape, n'importe qui pourrait se créer un compte et voir les réservations.

1. Menu **Authentication** → **Sign In / Providers** (ou **Settings**) :
   désactivez **Allow new users to sign up**.
2. Menu **Authentication** → **Users** → **Add user** → **Create new user** :
   votre e-mail et un mot de passe solide, cochez **Auto Confirm User**.
   C'est avec ce compte que vous vous connecterez sur `admin.html`.

## 3. Brancher le site

1. Menu **Project Settings** → **API** (ou **Data API**). Copiez :
   - **Project URL** (ex. `https://abcdefgh.supabase.co`)
   - la clé **anon public**
2. Collez-les dans `config.js` :
   ```js
   supabaseUrl: 'https://abcdefgh.supabase.co',
   supabaseAnonKey: 'eyJhbGciOi…',
   ```
   La clé *anon* peut être publique : les règles de la base n'autorisent les visiteuses qu'à
   **envoyer** une demande, jamais à lire les noms ou téléphones. Ne collez **jamais** la clé
   *service_role* dans le site.
3. Rechargez `admin.html` : le badge en haut passe de « Mode démo » à « En ligne » et la page
   demande de se connecter.

## Comment ça marche ensuite

- **Côté cliente** : dans la fiche d'une robe, elle choisit une date (4 jours de location),
  une taille, puis son nom et son téléphone, et envoie la demande. Les dates déjà prises sont
  barrées dans le calendrier.
- **Côté boutique (`admin.html`)** :
  - **À traiter** : les nouvelles demandes. Appelez ou écrivez sur WhatsApp (lien direct),
    puis **Confirmer** ou **Annuler** (une annulation libère les dates sur le site).
  - **Planning** : chaque robe, jour par jour, sur le mois.
  - **Ajouter** : saisir une location prise en boutique ou au téléphone, ou **bloquer** une robe
    (retouche, pressing, shooting…).
- Une même robe ne peut jamais être réservée deux fois sur les mêmes jours : la base le refuse.

## Réglages

- Durée de location : `rentalDays` dans `config.js` (1 = à la journée).
- Robes, prix, catégories : `catalogue.js`.

## Alertes de nouvelles demandes

- Dans `admin.html`, cliquez **Activer les alertes** : à chaque nouvelle demande (location ou essayage),
  un encadré apparaît, un petit son retentit et, si l'onglet est en arrière-plan, une notification
  du navigateur s'affiche. Le titre de l'onglet indique le nombre de demandes à traiter « (2) ».
  La page se met à jour toute seule toutes les 20 secondes : laissez-la ouverte à la boutique.
- Pour recevoir aussi un **e-mail** quand le site sera en ligne : dans Supabase, *Database > Webhooks*,
  créez un webhook sur l'insertion dans `reservations` et `rendez_vous` vers un service d'e-mail
  (Zapier, Make, ou une Edge Function). Cela demande un compte chez ce service.

## Infos de la boutique

Adresse, téléphones, WhatsApp, horaires, accessoires (prix) et conditions de location se modifient
tous dans `config.js` (les lignes marquées « À VÉRIFIER »). Les mentions légales et la politique de
confidentialité ont des passages surlignés à compléter (raison sociale, matricule fiscal, RNE, e-mail…).
