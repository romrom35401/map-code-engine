# 📦 Guide de Publication sur le VSCode Marketplace

Guide complet pour publier Code Analyzer sur le Visual Studio Code Marketplace.

---

## 🎯 Prérequis

### 1. Compte Azure DevOps

Tu as besoin d'un compte Microsoft pour créer une organisation Azure DevOps.

**Étapes :**
1. Va sur https://dev.azure.com
2. Connecte-toi avec ton compte Microsoft (ou crée-en un)
3. Clique sur "Create new organization"
4. Choisis un nom (ex: `code-analyzer-org`)

### 2. Publisher Name

Choisis un nom de publisher unique (ex: `yourname`, `code-analyzer-team`)

- **Doit être unique** sur le marketplace
- **Caractères autorisés** : lettres minuscules, chiffres, tirets
- **Exemple** : `john-doe`, `awesome-tools`

### 3. Personal Access Token (PAT)

**Créer un PAT :**

1. Va sur https://dev.azure.com/[ton-organisation]/_usersSettings/tokens
2. Clique sur "New Token"
3. Configure :
   - **Name** : `vscode-marketplace`
   - **Organization** : Ton organisation
   - **Expiration** : 90 days (ou custom)
   - **Scopes** : Sélectionne "Marketplace" → **Manage**
4. Clique sur "Create"
5. **⚠️ COPIE LE TOKEN** (tu ne pourras plus le voir après !)

---

## 🚀 Préparation de l'Extension

### Étape 1 : Vérifie les fichiers requis

```
vscode-extension-v2/
├── package.json          ✅ (avec toutes les infos)
├── README.md             ✅ (description marketing)
├── CHANGELOG.md          ✅ (historique des versions)
├── LICENSE               ✅ (MIT recommandé)
├── .vscodeignore         ✅ (fichiers à exclure)
├── resources/
│   ├── icon.png          ✅ (128x128px minimum)
│   └── screenshots/      ✅ (pour le README)
└── src/
    └── ...
```

### Étape 2 : Créer l'icône

**Dimensions requises :**
- **Minimum** : 128x128 pixels
- **Recommandé** : 256x256 pixels
- **Format** : PNG avec fond transparent

**Outils en ligne gratuits :**
- Canva : https://www.canva.com/
- Figma : https://www.figma.com/
- GIMP : https://www.gimp.org/

**Exemple d'icône simple :**
```bash
# Utilise un emoji converti en PNG
# 🚀 ou 📊 ou 🔍
```

### Étape 3 : .vscodeignore

Crée un fichier `.vscodeignore` pour exclure les fichiers inutiles :

```
.vscode/**
.vscode-test/**
src/**
.gitignore
.yarnrc
vsc-extension-quickstart.md
**/tsconfig.json
**/.eslintrc.json
**/*.map
**/*.ts
node_modules/**
```

### Étape 4 : README.md marketing

Crée un `README.md` attractif avec :

```markdown
# 🚀 Code Analyzer - Visualisation Intelligente de Code

Analysez et comprenez vos projets instantanément avec l'IA !

![Demo](resources/screenshots/demo.gif)

## ✨ Fonctionnalités

- 🧠 **Résumés IA** par Claude pour chaque module
- 📊 **Graphe interactif** des dépendances
- ⚡ **Analyse AST** ultra-rapide
- 🎨 **Visualisation moderne** intégrée
- 🔍 **Recherche intelligente** dans le code

## 🎬 Démo

![Screenshot 1](resources/screenshots/graph.png)
![Screenshot 2](resources/screenshots/details.png)

## 🚀 Utilisation

1. Ouvrez un projet TypeScript/JavaScript
2. Appuyez sur `Ctrl+Shift+P`
3. Tapez "Code Analyzer: Analyser et Visualiser"
4. Explorez votre projet visuellement !

## ⚙️ Configuration

Configurez votre clé API Anthropic pour les résumés IA :
- `Ctrl+,` → Settings
- Cherchez "Code Analyzer"
- Entrez votre clé API

## 📝 Licence

MIT
```

### Étape 5 : Screenshots

Prends des captures d'écran de ton extension :

1. **Graphe de dépendances** (obligatoire)
2. **Panneau de détails** avec résumé IA
3. **Vue d'ensemble** du projet
4. **Animation GIF** de l'utilisation (recommandé)

**Outils pour créer des GIFs :**
- ScreenToGif : https://www.screentogif.com/
- LICEcap : https://www.cockos.com/licecap/

---

## 📋 Publication Pas à Pas

### Étape 1 : Installer VSCE

```bash
npm install -g @vscode/vsce
```

### Étape 2 : Créer un Publisher

```bash
vsce create-publisher <ton-nom>
```

Exemple :
```bash
vsce create-publisher john-doe
```

Remplis les infos demandées :
- **Personal Access Token** : Colle ton PAT
- **Display name** : Ton nom ou celui de ton équipe
- **Email** : Ton email

### Étape 3 : Login

```bash
vsce login <ton-publisher>
```

Exemple :
```bash
vsce login john-doe
```

Entre ton PAT quand demandé.

### Étape 4 : Mettre à jour package.json

```json
{
  "publisher": "ton-publisher",
  "version": "2.0.0",
  "icon": "resources/icon.png",
  "repository": {
    "type": "git",
    "url": "https://github.com/toi/code-analyzer.git"
  }
}
```

### Étape 5 : Package l'extension

```bash
# Va dans le dossier de l'extension
cd vscode-extension-v2

# Compile le TypeScript
npm run compile

# Crée le package .vsix
vsce package
```

Cela crée un fichier `code-analyzer-2.0.0.vsix`

### Étape 6 : Teste le package localement

```bash
# Installe l'extension localement
code --install-extension code-analyzer-2.0.0.vsix

# Teste-la !
```

### Étape 7 : Publie !

```bash
vsce publish
```

**🎉 C'est fait !** Ton extension est sur le marketplace !

---

## 📊 Après Publication

### Surveiller les stats

Va sur https://marketplace.visualstudio.com/manage

Tu peux voir :
- Nombre de téléchargements
- Notes et avis
- Statistiques d'utilisation

### Mettre à jour l'extension

```bash
# 1. Modifie le code
# 2. Incrémente la version dans package.json
{
  "version": "2.0.1"
}

# 3. Mets à jour CHANGELOG.md
## [2.0.1] - 2024-XX-XX
- Correction de bug X
- Amélioration Y

# 4. Publie la mise à jour
vsce publish
```

### Auto-incrémentation de version

```bash
# Version patch (2.0.0 → 2.0.1)
vsce publish patch

# Version minor (2.0.0 → 2.1.0)
vsce publish minor

# Version major (2.0.0 → 3.0.0)
vsce publish major
```

---

## 🚨 Troubleshooting

### Erreur : "Publisher not found"

**Solution :**
```bash
vsce create-publisher ton-nom
vsce login ton-nom
```

### Erreur : "Missing publisher name"

**Solution :**
Ajoute `"publisher": "ton-nom"` dans `package.json`

### Erreur : "Icon must be at least 128x128"

**Solution :**
Redimensionne ton icône à 256x256 pixels minimum

### Erreur : "README.md is required"

**Solution :**
Crée un README.md à la racine du projet

### Erreur : "LICENSE file is required"

**Solution :**
```bash
# Copie la licence MIT
cp LICENSE vscode-extension-v2/
```

---

## 📈 Marketing de l'Extension

### 1. GitHub Repository

Crée un repo GitHub avec :
- README attractif
- Screenshots/GIFs
- Documentation complète
- Issues template

### 2. Annonce sur les réseaux

- Reddit : r/vscode, r/programming
- Twitter/X : #VSCode #Extension
- Dev.to : Article de blog
- Product Hunt : Lancement produit

### 3. Badges

Ajoute des badges au README :

```markdown
![Version](https://img.shields.io/visual-studio-marketplace/v/ton-publisher.code-analyzer)
![Downloads](https://img.shields.io/visual-studio-marketplace/d/ton-publisher.code-analyzer)
![Rating](https://img.shields.io/visual-studio-marketplace/r/ton-publisher.code-analyzer)
```

### 4. Documentation

Crée une documentation complète :
- Guide d'installation
- Tutoriels vidéo
- FAQ
- Exemples d'utilisation

---

## 💰 Monétisation (optionnel)

### Option 1 : Freemium

- Version gratuite : Fonctionnalités de base
- Version Pro : Résumés IA illimités, fonctionnalités avancées

### Option 2 : Open Source + Sponsoring

- Extension gratuite
- GitHub Sponsors pour le développement
- Patreon pour les supporters

### Option 3 : API Key partenaire

- Partenariat avec Anthropic
- Offrir des crédits API gratuits aux utilisateurs

---

## 📝 Checklist Finale

Avant de publier, vérifie :

- [ ] ✅ package.json complet avec toutes les infos
- [ ] ✅ README.md attractif avec screenshots
- [ ] ✅ CHANGELOG.md à jour
- [ ] ✅ LICENSE incluse (MIT recommandé)
- [ ] ✅ Icon PNG (256x256px minimum)
- [ ] ✅ .vscodeignore configuré
- [ ] ✅ Extension testée localement
- [ ] ✅ Code compilé sans erreurs
- [ ] ✅ Publisher créé et configuré
- [ ] ✅ PAT valide
- [ ] ✅ Repository GitHub (recommandé)

---

## 🎉 Publication Alpha

Pour une version Alpha gratuite :

```bash
# 1. Marque comme pre-release dans package.json
{
  "version": "2.0.0-alpha.1"
}

# 2. Ajoute un badge dans le README
![Alpha](https://img.shields.io/badge/status-alpha-orange)

# 3. Publie
vsce publish --pre-release
```

---

## 📞 Support

**Marketplace :**
- Documentation : https://code.visualstudio.com/api/working-with-extensions/publishing-extension
- Forum : https://github.com/microsoft/vscode-discussions

**VSCE :**
- GitHub : https://github.com/microsoft/vscode-vsce
- Issues : https://github.com/microsoft/vscode-vsce/issues

---

**🚀 Prêt à conquérir le VSCode Marketplace !**

Bonne chance avec ta publication ! 🎉
