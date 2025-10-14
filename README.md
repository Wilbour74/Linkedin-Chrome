# 🔍 LinkedIn Profile Scraper

Extension Chrome pour extraire et analyser les données des profils LinkedIn avec sauvegarde automatique dans Supabase.
Fait par Wilfried Bourgignon et Le-Savio NGUYEN
## 📋 Table des matières

- [Fonctionnalités](#-fonctionnalités)
- [Prérequis](#-prérequis)
- [Installation](#-installation)
- [Configuration Supabase](#-configuration-supabase)
- [Utilisation](#-utilisation)
- [Structure du projet](#-structure-du-projet)
- [Données extraites](#-données-extraites)
- [Dépannage](#-dépannage)
- [Contribuer](#-contribuer)
- [Licence](#-licence)

## 🚀 Fonctionnalités

### Extraction automatique des données
- **Informations personnelles** : Nom, prénom, poste actuel
- **Métriques sociales** : Nombre de relations et d'abonnés
- **Parcours professionnel** : Liste complète des expériences
- **Formation** : Certifications et formations académiques
- **Compétences** : Comptage automatique des skills

### Interface moderne
- **Design responsive** inspiré de LinkedIn
- **Messages de statut** en temps réel avec animations
- **Affichage structuré** des résultats par catégories
- **Gestion d'erreurs** complète avec messages explicites

### Sauvegarde automatique
- **Base de données Supabase** pour la persistance
- **Historique complet** des profils analysés
- **Métadonnées** (date d'extraction, URL du profil)

### Robustesse technique
- **Sélecteurs CSS multiples** avec fallbacks
- **Détection intelligente** des changements de layout LinkedIn
- **Validation des données** avant sauvegarde

## 🔧 Prérequis

- **Google Chrome** (version 88 ou supérieure)
- **Compte Supabase** (gratuit)
- **Profil LinkedIn** pour tester l'extraction

## 📦 Installation

### Étape 1: Télécharger l'extension

```bash
# Cloner le repository ou télécharger les fichiers
git clone [[URL_DU_REPO]](https://github.com/Wilbour74/Linkedin-Chrome.git)
cd linkedin-profile-scraper
```

### Étape 2: Installer l'extension dans Chrome

1. Ouvrez Chrome et allez dans `chrome://extensions/`
2. Activez le **"Mode développeur"** (toggle en haut à droite)
3. Cliquez sur **"Charger l'extension non empaquetée"**
4. Sélectionnez le dossier contenant les fichiers de l'extension
5. L'extension apparaît dans la liste et dans la barre d'outils

### Étape 3: Vérifier l'installation

✅ L'icône de l'extension doit apparaître dans la barre d'outils  
✅ Un clic dessus ouvre la popup avec le bouton "Extraire le profil LinkedIn"

## 🗄️ Configuration Supabase

### Créer un projet Supabase

1. Allez sur [supabase.com](https://supabase.com) et créez un compte
2. Créez un nouveau projet
3. Notez votre **URL du projet** et votre **clé API publique**

### Importer le schéma de base de données

1. Dans votre dashboard Supabase, allez dans **"SQL Editor"**
2. Créez une nouvelle requête
3. Copiez le contenu du fichier `supabase_schema.sql`
4. Exécutez la requête pour créer les tables

### Configurer l'extension

Ouvrez le fichier `popup.js` et modifiez les lignes 2-4 :

```javascript
// Remplacez par vos vraies clés Supabase
const SUPABASE_URL = 'https://votre-projet.supabase.co';
const SUPABASE_ANON_KEY = 'votre-cle-publique-ici';
```

⚠️ **Important** : Rechargez l'extension dans Chrome après modification

## 🎯 Utilisation

### Extraire un profil LinkedIn

1. **Naviguez** vers un profil LinkedIn (ex: `linkedin.com/in/john-doe`)
2. **Cliquez** sur l'icône de l'extension dans la barre d'outils
3. **Cliquez** sur le bouton "📊 Extraire le profil LinkedIn"
4. **Attendez** que l'extraction se termine (quelques secondes)
5. **Consultez** les résultats directement dans la popup

### Interface utilisateur

```
🔍 LinkedIn Profile Scraper
┌─────────────────────────────────────┐
│  📊 Extraire le profil LinkedIn     │
└─────────────────────────────────────┘

✅ Profil extrait avec succès !

📊 Données extraites
┌─────────────────────────────────────┐
│ 👤 Informations personnelles        │
│ Nom: Jean Dupont                    │
│ Poste: Développeur Full Stack       │
│ Relations: 1,250                    │
│ Abonnés: 3,400                      │
│                                     │
│ 💼 Expériences (3)                  │
│ • Senior Developer (TechCorp)       │
│ • Full Stack Developer (StartupXYZ) │
│ • Junior Developer (WebAgency)      │
│                                     │
│ 🎓 Formations (2)                   │
│ • Master Informatique (Sorbonne)    │
│ • Licence Info (IUT Paris)          │
│                                     │
│ 🔧 Compétences                      │
│ Nombre: 24                          │
└─────────────────────────────────────┘

✅ Données sauvegardées avec succès dans Supabase !
```

### Gestion des erreurs

L'extension affiche des messages explicites :

- ❌ **"Veuillez naviguer vers un profil LinkedIn"** - Vous n'êtes pas sur LinkedIn
- ❌ **"Cette page n'est pas un profil LinkedIn"** - URL incorrecte
- ⚠️ **"Données extraites mais non sauvegardées"** - Problème de configuration Supabase
- ❌ **"Erreur lors de l'extraction"** - Problème technique

## 📂 Structure du projet

```
linkedin-profile-scraper/
├── manifest.json           # Configuration de l'extension Chrome
├── popup.html              # Interface utilisateur principale
├── popup.js                # Logique de l'interface et Supabase
├── content.js              # Script d'extraction des données LinkedIn
├── supabase.js             # Bibliothèque Supabase (locale)
├── supabase_schema.sql     # Schéma de base de données
├── README.md               # Documentation (ce fichier)
├── icons/                  # Icônes de l'extension
│   ├── icon-16.png
│   ├── icon-32.png
│   ├── icon-64.png
│   └── icon-128.png
└── screenshots/            # Captures d'écran (optionnel)
```

## 📊 Données extraites

### Informations personnelles
- **Nom complet** : Prénom + Nom de famille
- **Poste actuel** : Titre professionnel affiché
- **URL du profil** : Lien permanent vers le profil

### Métriques sociales
- **Relations** : Nombre de connexions directes
- **Abonnés** : Nombre d'abonnés au profil

### Parcours professionnel
- **Expériences** : Liste des postes occupés
  - Titre du poste
  - Nom de l'entreprise
  - Format: "Titre (Entreprise)"

### Formation académique
- **Formations** : Diplômes et certifications
  - Nom du diplôme/certification
  - Institution
  - Format: "Diplôme (École)"

### Compétences
- **Nombre total** de compétences listées sur le profil

### Métadonnées
- **Date d'extraction** : Timestamp automatique
- **URL source** : Lien vers le profil analysé

## 🐛 Dépannage

### L'extension ne trouve rien

**Cause possible** : Changement de la structure HTML de LinkedIn

**Solutions** :
1. Vérifiez que vous êtes sur un profil LinkedIn complet
2. Actualisez la page et réessayez
3. Testez sur un autre profil LinkedIn

### Erreur de sauvegarde Supabase

**Causes possibles** :
- Clés Supabase incorrectes
- Table non créée
- Problème de permissions

**Solutions** :
1. Vérifiez vos clés dans `popup.js`
2. Réimportez le schéma `supabase_schema.sql`
3. Vérifiez les permissions RLS dans Supabase

### L'extension se déconnecte

**Cause** : Chrome a rechargé l'extension

**Solution** : Rechargez l'extension manuellement dans `chrome://extensions/`

### Données partielles extraites

**Normal** : Certains profils LinkedIn ont des sections privées ou vides

**Vérification** : Testez sur votre propre profil LinkedIn pour validation

## 🔒 Sécurité et confidentialité

### Données traitées
- L'extension ne traite que les données **publiquement visibles** sur LinkedIn
- **Aucun mot de passe** ou donnée sensible n'est collecté
- Les données sont stockées dans **votre propre base Supabase**

### Permissions
- `activeTab` : Accès uniquement à l'onglet actif
- `storage` : Sauvegarde des préférences locales
- `tabs` : Communication entre scripts

### Bonnes pratiques
- Ne partagez jamais vos clés Supabase
- Utilisez uniquement sur des profils publics
- Respectez les conditions d'utilisation de LinkedIn

## 🔄 Maintenance et mises à jour

### Sélecteurs CSS
LinkedIn change régulièrement sa structure. Les sélecteurs sont conçus avec des fallbacks multiples mais peuvent nécessiter des mises à jour.

### Base de données
Le schéma Supabase inclut des fonctions de nettoyage automatique des anciennes données.

### Performance
L'extension limite automatiquement le nombre d'éléments extraits pour éviter la surcharge.

## 🧪 Tests et validation

### Tests recommandés
1. **Profil complet** : Testez sur un profil avec toutes les sections remplies
2. **Profil minimal** : Testez sur un profil basique
3. **Votre profil** : Validez les données extraites avec vos vraies informations
4. **Profils internationaux** : Testez différentes langues

### Validation des données
```sql
-- Vérifier les derniers profils extraits
SELECT * FROM recent_profiles LIMIT 10;

-- Statistiques globales
SELECT * FROM linkedin_stats;

-- Profils avec des données manquantes
SELECT fullname, actual_post 
FROM linkedin_profiles 
WHERE actual_post = 'Non trouvé' OR experiences = '[]'::jsonb;
```

## 🤝 Contribuer

### Signaler un bug
1. Vérifiez que le problème n'est pas déjà signalé
2. Fournissez le maximum de détails :
   - URL du profil testé (sans données personnelles)
   - Message d'erreur exact
   - Version de Chrome
   - Capture d'écran si pertinent

### Améliorer l'extension
1. Fork du projet
2. Créez une branche feature : `git checkout -b feature/amelioration`
3. Testez vos modifications
4. Soumettez une pull request

### Ajouter des fonctionnalités
Idées d'améliorations :
- Export CSV/Excel des données
- Graphiques de statistiques
- Comparaison de profils
- Détection de mots-clés
- Notifications de mises à jour de profils

## 🌟 Fonctionnalités avancées

### Requêtes Supabase utiles

```sql
-- Top 10 des profils avec le plus de relations
SELECT fullname, actual_post, relations 
FROM linkedin_profiles 
ORDER BY relations DESC LIMIT 10;

-- Profils par entreprise
SELECT actual_post, COUNT(*) 
FROM linkedin_profiles 
WHERE actual_post LIKE '%Google%' 
GROUP BY actual_post;

-- Évolution temporelle
SELECT DATE(scraped_at), COUNT(*) 
FROM linkedin_profiles 
GROUP BY DATE(scraped_at) 
ORDER BY DATE(scraped_at) DESC;

-- Recherche fulltext
SELECT fullname, actual_post 
FROM linkedin_profiles 
WHERE to_tsvector('french', fullname || ' ' || actual_post) 
@@ plainto_tsquery('french', 'développeur javascript');
```

### Automatisation
Vous pouvez créer des scripts pour :
- Extraction en batch de listes de profils
- Notifications de nouveaux profils
- Rapports automatiques
- Synchronisation avec d'autres outils

## 📈 Métriques et analytics

### Vues disponibles
- `linkedin_stats` : Statistiques globales
- `recent_profiles` : Profils récents avec compteurs

### KPIs suggérés
- Nombre de profils extraits par jour
- Taux de succès d'extraction
- Profils les plus consultés
- Évolution des métriques sociales

## 📞 Support

### Auto-diagnostic
1. Vérifiez la console Chrome (F12 → Console)
2. Testez sur un autre profil LinkedIn
3. Rechargez l'extension
4. Vérifiez votre connexion Supabase

### Ressources
- [Documentation Chrome Extensions](https://developer.chrome.com/docs/extensions/)
- [Documentation Supabase](https://supabase.com/docs)
- [Guide LinkedIn API](https://docs.microsoft.com/en-us/linkedin/)

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

### Clause de non-responsabilité
Cette extension est un outil éducatif. L'utilisation doit respecter les conditions d'utilisation de LinkedIn et les réglementations locales sur la protection des données (RGPD, etc.).

---

**Développé avec ❤️ pour la communauté des développeurs**

*Dernière mise à jour : Octobre 2025*