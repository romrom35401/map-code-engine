# 📁 Structure du Projet Code Analyzer

```
code-analyzer/
│
├── 📄 README.md                    # Documentation complète
├── 📄 QUICKSTART.md                # Guide de démarrage rapide (5 min)
├── 📄 CONTRIBUTING.md              # Guide de contribution
├── 📄 CHANGELOG.md                 # Historique des versions
├── 📄 LICENSE                      # Licence MIT
│
├── 🐍 FICHIERS PYTHON
│   ├── code_analyzer.py            # ⭐ Analyseur principal Python
│   ├── example_usage.py            # Exemple d'utilisation simple
│   ├── advanced_examples.py        # Exemples avancés avec menu
│   └── requirements.txt            # Dépendances Python
│
├── ⚙️ CONFIGURATION
│   ├── .env.example                # Template de configuration
│   ├── .gitignore                  # Fichiers à ignorer par Git
│   └── quick_start.sh              # Script d'installation automatique
│
├── 📦 EXTENSION VSCODE
│   └── vscode-extension/
│       ├── README.md               # Doc de l'extension
│       ├── package.json            # Manifest de l'extension
│       ├── tsconfig.json           # Config TypeScript
│       └── src/
│           ├── extension.ts        # ⭐ Code principal de l'extension
│           └── typescript_analyzer.ts  # Analyseur TypeScript/JS
│
└── 📊 RÉSULTATS (générés après analyse)
    └── analysis_output/
        ├── dependency_graph.json   # Graphe de dépendances
        ├── modules_details.json    # Détails complets
        └── project_summary.txt     # Résumé textuel

```

## 🎯 Fichiers Clés

### Python - Analyseur de Code

| Fichier | Description | Utilisation |
|---------|-------------|-------------|
| `code_analyzer.py` | Analyseur principal | `python code_analyzer.py /chemin/projet` |
| `example_usage.py` | Exemple simple | `python example_usage.py` |
| `advanced_examples.py` | Exemples avancés | `python advanced_examples.py` |

### TypeScript - Extension VSCode

| Fichier | Description | Utilisation |
|---------|-------------|-------------|
| `extension.ts` | Extension VSCode | Ouvrir dans VSCode, appuyer sur F5 |
| `typescript_analyzer.ts` | Analyseur TS/JS | Importé par extension.ts |

### Documentation

| Fichier | Description | Pour qui ? |
|---------|-------------|-----------|
| `README.md` | Documentation complète | Tous |
| `QUICKSTART.md` | Démarrage en 5 min | Débutants |
| `CONTRIBUTING.md` | Guide de contribution | Contributeurs |

## 🚀 Démarrage Ultra-Rapide

### Option 1 : Script automatique (recommandé)

```bash
chmod +x quick_start.sh
./quick_start.sh
```

### Option 2 : Manuel

```bash
# 1. Python
pip install -r requirements.txt

# 2. Configure (optionnel)
cp .env.example .env
nano .env  # Ajoute ta clé API

# 3. Lance
python code_analyzer.py ./mon_projet
```

### Option 3 : VSCode Extension

```bash
cd vscode-extension
npm install
npm run compile
code .
# Puis F5
```

## 📊 Workflow Typique

```
1. 📥 Télécharge/Clone le projet
        ↓
2. 🔧 Installe les dépendances
   python: pip install -r requirements.txt
   vscode: npm install
        ↓
3. ⚙️ Configure (optionnel)
   Ajoute ta clé API Anthropic
        ↓
4. 🚀 Lance l'analyse
   python code_analyzer.py /ton/projet
        ↓
5. 📊 Consulte les résultats
   cat analysis_output/project_summary.txt
        ↓
6. 🔍 Explore le graphe
   VSCode: Code Analyzer: Afficher le graphe
```

## 🎨 Personnalisation

### Analyser sans IA (gratuit)
```python
analyzer = CodeAnalyzer()  # Pas de clé API
analyzer.analyze_directory("./projet")
```

### Analyser seulement certains fichiers
```python
analyzer = CodeAnalyzer()
analyzer.analyze_file("mon_fichier.py")
```

### Export personnalisé
```python
analyzer.analyze_directory("./projet")
analyzer.generate_ai_summaries()

# Export custom
graph = analyzer.build_dependency_graph()
with open("mon_graphe.json", "w") as f:
    json.dump(graph, f)
```

## 💡 Cas d'Usage

### 1. Onboarding sur un nouveau projet
```bash
# Génère un résumé complet pour comprendre rapidement
python code_analyzer.py /nouveau/projet
cat analysis_output/project_summary.txt
```

### 2. Documentation automatique
```bash
# Utilise les résumés IA pour générer de la doc
python advanced_examples.py
# Choix 6: Export documentation Markdown
```

### 3. Détection de code complexe
```bash
python advanced_examples.py
# Choix 3: Détection des fonctions complexes
```

### 4. Audit de dépendances
```bash
python advanced_examples.py
# Choix 4: Analyse des dépendances
```

## 🆘 Aide

### Problèmes fréquents

**"Module 'anthropic' not found"**
```bash
pip install anthropic
```

**"Permission denied: quick_start.sh"**
```bash
chmod +x quick_start.sh
```

**"No API key found"**
```bash
export ANTHROPIC_API_KEY='sk-ant-...'
# ou configure .env
```

## 📞 Support

- 📖 Lis le [README.md](README.md) complet
- 🚀 Suis le [QUICKSTART.md](QUICKSTART.md)
- 🐛 Signale un bug dans les issues GitHub
- 💬 Contribue via [CONTRIBUTING.md](CONTRIBUTING.md)

---

**🎉 Bon coding et bonne analyse !**
