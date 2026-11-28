# KLXT CRM — installation (≈ 20 min)

Contenu du dossier :

| Fichier | Rôle |
|---|---|
| `index.html`, `sw.js`, `manifest.webmanifest`, `icon-*.png` | L'app (à héberger, puis installer sur téléphone + ordi) |
| `apps-script/Code.gs` | Le relais Google : formulaire du site → app, synchro, contrats Portant |
| `import-hubspot.json` | Tes 94 contacts + 11 deals HubSpot, nettoyés (tests retirés, faux emails `unknownXX@` vidés) |

---

## 1. Le relais Apps Script

1. Crée une **Google Sheet** vide (ex. « KLXT CRM — base »).
2. **Extensions → Apps Script**, efface le code par défaut, colle `apps-script/Code.gs`.
3. En haut du fichier, dans `CONFIG` :
   - `SYNC_KEY` : remplace par une longue phrase secrète (garde-la, elle va dans l'app).
   - `PORTANT_WEBHOOK_URL` : optionnel (voir étape 4).
   - `CONTRACTS_FOLDER_ID` : optionnel, l'ID du dossier Drive où Portant range les contrats (la partie après `/folders/` dans l'URL).
   - Les ID de tes deux Sheets (« DEMANDES PRODS by KLXT » et « Inscriptions Créneaux ») sont **déjà renseignés**.
4. Sélectionne la fonction **`setup`** → **Exécuter** → accepte les autorisations. Le journal doit afficher le nombre de lignes lues dans chacun de tes formulaires.
5. **Déployer → Nouveau déploiement → ⚙️ Application Web**
   - Exécuter en tant que : **Moi**
   - Qui a accès : **Tout le monde**
6. Copie l'**URL qui finit par `/exec`**.

> Après toute modification du script : Déployer → Gérer les déploiements → ✏️ → Version : **Nouvelle version**. Sinon l'ancienne version reste en ligne.

## 2. Héberger l'app (gratuit, GitHub Pages)

1. Crée un dépôt GitHub (ex. `klxt-crm`), **privé ou public**. Les données ne sont pas dans les fichiers : elles restent sur tes appareils et dans ta Sheet.
2. Uploade `index.html`, `sw.js`, `manifest.webmanifest` et les 3 `icon-*.png`. **N'uploade pas** `import-hubspot.json` ni `apps-script/`.
3. Settings → Pages → Source : branche `main`, dossier `/root` → Save.
4. Ton app est en ligne sur `https://<ton-pseudo>.github.io/klxt-crm/`.

(Netlify Drop marche aussi : tu glisses le dossier sur app.netlify.com/drop.)

> Avec un compte GitHub gratuit, Pages ne fonctionne que sur un dépôt **public**. Ce n'est pas grave : seul le code y est, aucune donnée.

## 3. Installer et configurer

1. Ouvre l'URL sur ton **ordi** (Chrome/Edge), puis clique sur l'icône « Installer » dans la barre d'adresse.
2. **Réglages → Synchronisation** : colle l'URL `/exec` et ta clé, puis « Enregistrer & tester ».
3. **Réglages → Importer un fichier** → `import-hubspot.json`. Ce fichier contient **tout ton HubSpot** : 94 contacts (avec artiste, Insta, TikTok, YouTube, style, ville), 8 entreprises, 11 deals, 57 tâches et les notes. Les données partent dans la Sheet à la synchro suivante.
   Tu peux réimporter le fichier sans risque : il ne crée pas de doublons et n'écrase pas une fiche que tu as modifiée dans l'app.
4. Sur ton **iPhone** : ouvre l'URL dans **Safari** → Partager → « Sur l'écran d'accueil ». Sur **Android** : Chrome → ⋮ → « Installer l'application ».
   Mets la même URL et la même clé dans Réglages : tout se télécharge.

5. **Seulement après cette première synchro** : retourne dans Apps Script et exécute **`installTriggers`**. L'import de tes formulaires démarre alors toutes les 10 minutes.
   L'ordre compte : tes contacts HubSpot doivent déjà être dans la base pour que les inscriptions et les demandes s'y rattachent au lieu de créer des doublons.

Hors ligne, l'app s'ouvre et fonctionne normalement. La pastille en haut indique « X en attente », et tout part dès que le réseau revient.

## 4. Tes formulaires : rien à modifier

Tes deux formulaires et leurs scripts restent tels quels. Le relais **lit** leurs Sheets (sans jamais rien y écrire) toutes les 10 minutes, et aussi à chaque synchro de l'app.

**Demandes de prod** (« DEMANDES PRODS by KLXT » → onglet Demandes) :
- retrouve le contact (par email, téléphone ou nom d'artiste) ou le crée, avec le tag « Demande prod » ;
- crée un deal au prix et à l'acompte de la demande, en « Session payante proposée », avec une relance le jour même ;
- ignore les lignes de test (`test-demande-prod@example.com`, liste modifiable dans `IGNORE_EMAILS`).

**Inscriptions aux lives** (« Inscriptions Créneaux » → onglet Inscriptions, avec la date et le titre tirés de l'onglet Creneaux) :
- retrouve ou crée le contact, avec les tags « SLJ » et le rôle (Rappeur, Chanteur…), plus Insta, TikTok, YouTube et WhatsApp. Le 0 manquant des numéros est remis automatiquement ;
- ajoute une note « 🎤 Inscrit à Street Live Jam 26 — 25/11/2026 » : tu vois combien de lives chaque artiste a faits ;
- si le live date de moins de 21 jours et que l'artiste n'a pas déjà un deal en cours, crée un deal « Est venu au live », avec une relance 2 jours après le live. C'est ton entonnoir live → prod.
- Les noms d'artiste sont comparés sans accents, tirets ni majuscules : « Ohjee » retrouve bien « Oh-jee ».

Une même ligne n'est jamais importée deux fois.

Quand tu seras prêt à quitter HubSpot, il suffira de retirer l'appel HubSpot de tes deux scripts de formulaire. Ils continueront à remplir leurs Sheets, et c'est tout ce dont le relais a besoin.

## 5. Portant

### Contrats droit à l'image et à la voix (les inscriptions aux lives)
Dans Portant, ouvre ton workflow actuel et **remplace la source « HubSpot contact » par « Google Sheets »** :
1. Source : choisis la Sheet **Inscriptions Créneaux**, onglet **Inscriptions**.
2. Active **Auto-create** : chaque nouvelle inscription génère son contrat, puis la signature électronique et l'envoi par email se déroulent comme avant.
3. Remplace les tags HubSpot de ton modèle par les noms de colonnes : `{{Nom d'artiste}}`, `{{Prenom}}`, `{{Nom}}`, `{{Email}}`, `{{Instagram}}`, `{{WhatsApp}}`, `{{Role}}`… (je te donne la correspondance exacte dès que j'ai vu ton modèle).

Offre gratuite de Portant : 30 crédits par mois. Si tu fais plus de 30 inscriptions par mois, il faudra surveiller ce plafond.

### Contrats de prod (optionnel, plus tard)
Le bouton **Générer le contrat** sur un deal ajoute une ligne dans l'onglet **Contrats** de la base (`ref, date, artiste, nom_complet, email, telephone, instagram, prod, prix, acompte, solde, producteur, deal_id, demande_le`). Un second workflow Portant branché sur cet onglet pourra s'en servir le jour où tu voudras un contrat de prod. Pour récupérer le lien du contrat dans l'app, mets `{{ref}}` dans le nom du fichier de sortie et renseigne `CONTRACTS_FOLDER_ID`.

## 6. DM Instagram (≈ 15 min, une seule fois)

Tes conversations Instagram arrivent dans l'onglet **DM** de l'app. Chaque personne qui t'écrit devient un contact, retrouvé par son pseudo ou créé avec le tag « DM Insta ». Les DM sans réponse remontent dans « Aujourd'hui ». Tu continues de répondre dans Instagram ; le CRM sert à suivre.

**a. Compte Instagram pro.** Dans Instagram : Paramètres → Type de compte et outils → passe en compte **Créateur** (ou Entreprise). Ensuite : Paramètres → Messages et réponses aux stories → Contrôles des messages → Outils connectés → active **« Autoriser l'accès aux messages »**.

**b. App Meta (gratuite, pas de page Facebook nécessaire).**
1. Va sur developers.facebook.com, connecte-toi et crée ton compte développeur si on te le demande.
2. Mes apps → **Créer une app** → cas d'usage **« Gérer la messagerie et le contenu sur Instagram »**. Donne-lui un nom (ex. « KLXT CRM ») ; pas besoin de portefeuille business.
3. Dans l'app : **Instagram → Configuration de l'API avec Instagram Login** → section « Générer des tokens d'accès » → **Ajouter un compte**, connecte ton Instagram.
   Si Instagram t'envoie une invitation de testeur : app Instagram → Paramètres → Applications et sites web → Invitations de testeur → Accepter.
4. Clique **Générer le token** à côté de ton compte et copie-le.
   L'app reste en mode développement : c'est normal, elle ne sert qu'à toi.

**c. Script.**
1. Remplace le contenu de ton script par le nouveau `Code.gs`, puis colle le token dans `IG_TOKEN` (en haut, dans CONFIG).
2. Optionnel : mets dans `IG_IGNORE` les pseudos à ne jamais importer (potes, famille).
3. Enregistre, choisis la fonction **`igConnect`** → Exécuter → accepte la nouvelle autorisation (accès à des services externes).
4. Le journal doit afficher « ✅ Connecté à @ton_pseudo » et le nombre de conversations importées (30 derniers jours).
5. Vide `IG_TOKEN` et enregistre. Le token est gardé dans les propriétés du script et se renouvelle tout seul chaque semaine.
6. **Déployer → Gérer les déploiements → ✏️ → Nouvelle version** (sinon l'app parle encore à l'ancien script).

Le déclencheur `importNow` (installé à l'étape 1) lit les DM toutes les 10 min. Chaque synchro de l'app lit aussi les nouveautés, au plus toutes les 2 min. Le bouton « Rafraîchir les DM » force une lecture immédiate.

**Bon à savoir**
- Lire les DM via l'API ne les marque pas comme lus dans Instagram.
- Seuls les 20 derniers messages d'une conversation sont lisibles par l'API ; le CRM en garde 40 au fil des lectures. Les vocaux, photos et partages apparaissent sous forme d'étiquette (« 🎙️ Message vocal »…).
- « Traité ✓ » retire une conversation de « À répondre » sans répondre (ex. un simple merci). Elle revient dès que la personne réécrit.
- Les messages sont stockés dans l'onglet Data de ta Google Sheet (privée). `igDisconnect` débranche Instagram.
- Si l'onglet DM affiche « Token Instagram expiré », regénère un token (étape b.4) et relance `igConnect`. Ça n'arrive que si le script n'a pas tourné pendant ~60 jours.
- Si certaines conversations n'apparaissent pas (ex. celles restées dans « Demandes »), réponds une fois dans Instagram pour les accepter.

## 7. Pipelines et entreprises

- **Pipeline → ✏️ Modifier les étapes** : renomme, ajoute, supprime ou réordonne les étapes, et règle le délai de relance et la probabilité. Si tu supprimes une étape, ses deals passent à l'étape précédente.
- **+ Pipeline** crée un autre pipeline (booking de lives, mix, etc.). Les chips en haut te font passer de l'un à l'autre. Dans un deal, le champ « Pipeline » le déplace.
- Les demandes du site et les inscriptions aux lives arrivent toujours dans le pipeline principal (« Prods »).
- **Contacts → 🏢 Entreprises** : liste des entreprises et partenaires. Tu lies un contact à une entreprise depuis sa fiche (Modifier → Entreprise).

## Sauvegardes

La Sheet (onglet **Data**) contient toute ta base, versionnée par Google. Tu peux aussi faire **Réglages → Exporter (JSON)** de temps en temps.
