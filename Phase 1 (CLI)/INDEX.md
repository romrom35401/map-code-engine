# 🎯 Code Analyzer - Index Principal

Bienvenue dans **Code Analyzer** ! Ce fichier est ton point de départ pour naviguer dans le projet.

---

## 🚀 Démarrage Rapide (3 étapes)

```bash
# 1. Installe les dépendances
pip install -r requirements.txt

# 2. Configure (optionnel)
export ANTHROPIC_API_KEY='ta-clé-api'

# 3. Lance l'analyse
python code_analyzer.py /ton/projet
```

**✅ C'est tout !** Les résultats sont dans `analysis_output/`

---

## 📚 Documentation

### 🎯 Pour Commencer

| Document | Description | Temps |
|----------|-------------|-------|
| **[QUICKSTART.md](QUICKSTART.md)** | Démarrage ultra-rapide | 5 min |
| **[README.md](README.md)** | Documentation complète | 15 min |
| **[INSTALL.md](INSTALL.md)** | Guide d'installation détaillé | 10 min |

### 📖 Guides Avancés

| Document | Description | Pour qui ? |
|----------|-------------|------------|
| **[ARCHITECTURE.md](ARCHITECTURE.md)** | Architecture technique | Développeurs |
| **[STRUCTURE.md](STRUCTURE.md)** | Structure du projet | Tous |
| **[CONTRIBUTING.md](CONTRIBUTING.md)** | Comment contribuer | Contributeurs |
| **[CHANGELOG.md](CHANGELOG.md)** | Historique des versions | Tous |

### 🔌 Extension VSCode

| Document | Description |
|----------|-------------|
| **[vscode-extension/README.md](vscode-extension/README.md)** | Doc de l'extension |

---

## 💻 Fichiers Principaux

### Python - Analyseur de Code

| Fichier | Description | Commande |
|---------|-------------|----------|
| **`code_analyzer.py`** | 🌟 Analyseur principal | `python code_analyzer.py /projet` |
| **`example_usage.py`** | Exemple simple | `python example_usage.py` |
| **`advanced_examples.py`** | Exemples avancés | `python advanced_examples.py` |

### TypeScript - Extension VSCode

| Fichier | Description |
|---------|-------------|
| **`vscode-extension/src/extension.ts`** | Extension VSCode |
| **`vscode-extension/src/typescript_analyzer.ts`** | Analyseur TS/JS |

---

## 🎨 Cas d'Usage

### 1️⃣ Comprendre un nouveau projet

```bash
# Génère un résumé complet
python code_analyzer.py /nouveau/projet
cat analysis_output/project_summary.txt
```

**Résultat :** Résumé de tous les modules avec résumés IA

### 2️⃣ Visualiser les dépendances

```bash
# Dans VSCode
Ctrl+Shift+P → "Code Analyzer: Afficher le graphe"
```

**Résultat :** Graphe interactif des dépendances

### 3️⃣ Analyser sans IA (gratuit)

```python
from code_analyzer import CodeAnalyzer

analyzer = CodeAnalyzer()  # Sans clé API
analyzer.analyze_directory("./projet")
print(analyzer.generate_human_summary())
```

**Résultat :** Analyse complète sans coûts API

### 4️⃣ Détecter le code complexe

```bash
python advanced_examples.py
# Choix 3: Détection des fonctions complexes
```

**Résultat :** Top 10 des fonctions les plus complexes

### 5️⃣ Générer de la documentation

```bash
python advanced_examples.py
# Choix 6: Export documentation Markdown
```

**Résultat :** Documentation Markdown générée

---

## 🔧 Configuration

### Clé API Anthropic (optionnel)

```bash
# Méthode 1 : Variable d'environnement
export ANTHROPIC_API_KEY='sk-ant-...'

# Méthode 2 : Fichier .env
cp .env.example .env
nano .env  # Édite et ajoute ta clé

# Méthode 3 : VSCode Settings
# Ctrl+, → Code Analyzer → API Key
```

### Obtenir une clé gratuite

1. Va sur https://console.anthropic.com/
2. Crée un compte
3. Settings → API Keys → Create Key
4. Copie la clé (format: `sk-ant-...`)

---

## 🎯 Raccourcis Pratiques

### Installation Automatique

```bash
./quick_start.sh
```

### Analyse Rapide

```bash
# Projet actuel
python code_analyzer.py .

# Projet externe
python code_analyzer.py /chemin/vers/projet

# Sans résumés IA
python code_analyzer.py . --no-ai  # (à implémenter)
```

### VSCode Extension

```bash
cd vscode-extension
npm install && npm run compile
code .
# Appuie sur F5
```

---

## 📊 Structure du Projet

```
code-analyzer/
├── 📄 README.md                    Documentation complète
├── 📄 QUICKSTART.md                Démarrage en 5 min
├── 📄 INSTALL.md                   Guide d'installation
├── 📄 ARCHITECTURE.md              Architecture technique
├── 📄 STRUCTURE.md                 Structure du projet
├── 📄 CONTRIBUTING.md              Guide de contribution
├── 📄 CHANGELOG.md                 Historique
│
├── 🐍 code_analyzer.py             ⭐ Analyseur Python
├── 🐍 example_usage.py             Exemple simple
├── 🐍 advanced_examples.py         Exemples avancés
├── 📦 requirements.txt             Dépendances
│
├── ⚙️ .env.example                 Template config
├── ⚙️ .gitignore                   Git ignore
├── 🚀 quick_start.sh               Installation auto
│
└── 📦 vscode-extension/            Extension VSCode
    ├── src/
    │   ├── extension.ts            Code principal
    │   └── typescript_analyzer.ts  Analyseur TS
    ├── package.json                Manifest
    └── README.md                   Doc extension
```

---

## ❓ FAQ Rapide

### Q: Dois-je payer pour utiliser Code Analyzer ?

**R:** Non ! L'analyseur est gratuit. Les résumés IA sont optionnels et nécessitent une clé API Anthropic (gratuite pour commencer).

### Q: Quels langages sont supportés ?

**R:** Python et TypeScript/JavaScript. D'autres langages sont prévus en Phase 2.

### Q: Puis-je l'utiliser sans connexion Internet ?

**R:** Oui, sauf pour les résumés IA qui nécessitent l'API Claude.

### Q: Est-ce que mon code est envoyé à Anthropic ?

**R:** Non ! Seules les métadonnées (noms de fonctions, imports) sont envoyées pour générer les résumés.

### Q: Comment contribuer ?

**R:** Lis [CONTRIBUTING.md](CONTRIBUTING.md) !

---

## 🆘 Besoin d'Aide ?

### Problèmes fréquents

| Problème | Solution |
|----------|----------|
| "Module not found" | `pip install -r requirements.txt` |
| "Invalid API key" | Vérifie ta clé sur console.anthropic.com |
| Extension ne marche pas | `npm install && npm run compile` |
| Analyse lente | Désactive l'IA : `analyzer = CodeAnalyzer()` |

### Support

- 📖 Lis la [documentation complète](README.md)
- 🐛 Ouvre une issue sur GitHub
- 💬 Rejoins la communauté

---

## 🎉 Prêt à Commencer !

### Voie Express (5 minutes)

```bash
# Clone ou télécharge le projet
cd code-analyzer

# Installation automatique
./quick_start.sh

# Analyse ton premier projet
python code_analyzer.py /ton/projet
```

### Ou Choisis Ton Parcours

1. **👤 Débutant** → [QUICKSTART.md](QUICKSTART.md)
2. **💻 Développeur** → [README.md](README.md)
3. **🔧 Admin/DevOps** → [INSTALL.md](INSTALL.md)
4. **🏗️ Contributeur** → [CONTRIBUTING.md](CONTRIBUTING.md)

---

## 📞 Liens Rapides

- **🏠 Accueil** → [README.md](README.md)
- **🚀 Démarrage** → [QUICKSTART.md](QUICKSTART.md)
- **📦 Installation** → [INSTALL.md](INSTALL.md)
- **🏛️ Architecture** → [ARCHITECTURE.md](ARCHITECTURE.md)
- **🤝 Contribuer** → [CONTRIBUTING.md](CONTRIBUTING.md)
- **🔌 VSCode** → [vscode-extension/README.md](vscode-extension/README.md)

---

**🎯 Bon coding et excellente analyse !**

*Code Analyzer - Phase 1 : Le Moteur*
*Rendre le code compréhensible, un fichier à la fois 🚀*
