# 🚀 Code Analyzer - Phase 1 : Le Moteur

**Transformez vos projets illisibles en documentation claire avec l'IA !**

Ce projet analyse automatiquement votre code Python ou TypeScript/JavaScript et génère :
- 📊 Un graphe de dépendances interactif
- 💡 Des résumés IA pour chaque module (grâce à Claude)
- 📄 Un rapport humain compréhensible
- 🔍 L'extraction complète de la structure du code (fonctions, classes, imports)

---

## 📦 Contenu du Projet

### Version Python
- `code_analyzer.py` - Analyseur Python utilisant AST
- `example_usage.py` - Exemple d'utilisation
- `requirements.txt` - Dépendances Python

### Version TypeScript/VSCode Extension
- `vscode-extension/` - Extension VSCode complète
  - `src/extension.ts` - Code principal de l'extension
  - `src/typescript_analyzer.ts` - Analyseur TypeScript
  - `package.json` - Configuration de l'extension

---

## 🔧 Installation

### Version Python

```bash
# 1. Installe les dépendances
pip install -r requirements.txt

# 2. Configure ta clé API Anthropic (optionnel mais recommandé)
export ANTHROPIC_API_KEY='sk-ant-...'

# 3. Lance l'analyse
python code_analyzer.py /chemin/vers/ton/projet
```

### Version VSCode Extension

```bash
# 1. Va dans le dossier de l'extension
cd vscode-extension

# 2. Installe les dépendances
npm install

# 3. Compile le TypeScript
npm run compile

# 4. Ouvre VSCode
code .

# 5. Lance l'extension en mode debug
# Appuie sur F5 dans VSCode
```

Pour installer l'extension de façon permanente :
```bash
npm run package
code --install-extension code-analyzer-1.0.0.vsix
```

---

## 🎯 Utilisation

### Python - Ligne de commande

#### Analyse simple
```bash
python code_analyzer.py ./mon_projet
```

#### Analyse avec résumés IA
```bash
export ANTHROPIC_API_KEY='ta-clé-api'
python code_analyzer.py ./mon_projet
```

#### Utilisation dans ton code
```python
from code_analyzer import CodeAnalyzer

# Crée l'analyseur
analyzer = CodeAnalyzer(anthropic_api_key="sk-ant-...")

# Analyse un projet
analyzer.analyze_directory("./mon_projet")

# Génère les résumés IA
analyzer.generate_ai_summaries()

# Sauvegarde les résultats
analyzer.save_results("./output")

# Affiche le résumé
print(analyzer.generate_human_summary())
```

### VSCode Extension

#### Commandes disponibles
1. **Analyser tout le projet** (`Ctrl+Shift+P` → "Code Analyzer: Analyser tout le projet")
   - Scanne tous les fichiers TS/JS du projet
   - Génère les résumés IA
   - Crée le graphe de dépendances

2. **Analyser le fichier actuel** (`Ctrl+Shift+P` → "Code Analyzer: Analyser le fichier actuel")
   - Analyse rapide du fichier ouvert
   - Affiche les fonctions, classes et imports

3. **Afficher le graphe** (`Ctrl+Shift+P` → "Code Analyzer: Afficher le graphe de dépendances")
   - Visualisation interactive du graphe
   - Clique sur les nœuds pour voir les résumés

#### Configuration
1. Ouvre les paramètres VSCode (`Ctrl+,`)
2. Cherche "Code Analyzer"
3. Configure ta clé API Anthropic (optionnel)

---

## 📊 Résultats Générés

Après analyse, tu obtiens dans le dossier `analysis_output/` (ou `.code-analysis/` pour VSCode) :

### 1. `dependency_graph.json`
Graphe de dépendances au format JSON :
```json
{
  "nodes": [
    {
      "id": "/path/to/file.py",
      "label": "file.py",
      "summary": "Gère l'authentification OAuth2",
      "functionsCount": 5,
      "classesCount": 2
    }
  ],
  "edges": [
    {
      "from": "/path/to/file1.py",
      "to": "/path/to/file2.py",
      "type": "import"
    }
  ]
}
```

### 2. `modules_details.json`
Détails complets de chaque module :
```json
{
  "/path/to/file.py": {
    "file_path": "/path/to/file.py",
    "imports": ["os", "json", "anthropic"],
    "functions": [
      {
        "name": "authenticate_user",
        "line_number": 42,
        "calls": ["validate_token", "get_user_data"],
        "decorators": ["async"],
        "parameters": ["username", "password"]
      }
    ],
    "classes": [...],
    "ai_summary": "Gère l'authentification OAuth2"
  }
}
```

### 3. `project_summary.txt`
Résumé lisible par un humain :
```
======================================================================
📊 RÉSUMÉ DU PROJET
======================================================================

📁 Nombre total de fichiers analysés: 15

⚙️  Fonctions totales: 87
🏗️  Classes totales: 23

======================================================================
📄 MODULES DU PROJET
======================================================================

📌 auth.py
   💡 Gère l'authentification OAuth2 des utilisateurs
   • 12 fonction(s), 3 classe(s)
   • Classes: OAuthHandler, TokenValidator, UserSession
   • Fonctions: login, logout, refresh_token, validate_user, ...

📌 database.py
   💡 Interface de connexion à la base de données PostgreSQL
   • 8 fonction(s), 2 classe(s)
   ...
```

---

## 🎨 Fonctionnalités Principales

### Extraction automatique (AST)
- ✅ Fonctions et leurs appels
- ✅ Classes et méthodes
- ✅ Imports et exports
- ✅ Variables globales
- ✅ Décorateurs
- ✅ Fonctions async

### Résumés IA (Claude)
- 💡 Une phrase par module
- 🎯 Focus sur l'objectif principal
- 🚀 Utilise Claude Sonnet 4 pour la meilleure qualité

### Graphe de dépendances
- 🕸️ Visualisation interactive (VSCode)
- 📊 Export JSON pour outils externes
- 🔗 Suivi des imports entre fichiers

---

## 🔑 Configuration de l'API Claude

### Obtenir une clé API
1. Va sur https://console.anthropic.com/
2. Crée un compte ou connecte-toi
3. Va dans "API Keys"
4. Crée une nouvelle clé

### Configurer la clé

**Python:**
```bash
export ANTHROPIC_API_KEY='sk-ant-...'
```

**VSCode:**
1. Ouvre les paramètres (`Ctrl+,`)
2. Cherche "Code Analyzer"
3. Entre ta clé dans "Anthropic API Key"

Ou utilise le fichier `.env` :
```env
ANTHROPIC_API_KEY=sk-ant-...
```

---

## 🛠️ Architecture Technique

### Python (AST)
```
code_analyzer.py
├─ ASTAnalyzer (ast.NodeVisitor)
│  ├─ visit_Import()
│  ├─ visit_FunctionDef()
│  ├─ visit_ClassDef()
│  └─ visit_Assign()
│
├─ CodeAnalyzer
│  ├─ analyze_file()
│  ├─ analyze_directory()
│  ├─ generate_ai_summaries()
│  ├─ build_dependency_graph()
│  └─ save_results()
```

### TypeScript
```
typescript_analyzer.ts
├─ TypeScriptAnalyzer
│  ├─ analyzeFile()
│  ├─ visitNode()
│  ├─ extractFunctionInfo()
│  ├─ extractClassInfo()
│  ├─ generateAISummaries()
│  └─ buildDependencyGraph()
```

### Extension VSCode
```
extension.ts
├─ activate()
├─ analyzeProject()
├─ analyzeCurrentFile()
└─ showDependencyGraph()
```

---

## 🚀 Roadmap (Phase 2-3)

### Phase 2 : Interface Web
- [ ] Dashboard interactif
- [ ] Recherche dans le code
- [ ] Filtrage par type de module
- [ ] Export en diagrammes (Mermaid, PlantUML)

### Phase 3 : Analyse Avancée
- [ ] Détection de code mort
- [ ] Suggestions de refactoring
- [ ] Analyse de complexité
- [ ] Génération de tests automatiques

---

## 🐛 Debugging

### L'analyse ne trouve pas mes fichiers
- Vérifie que tu es dans le bon répertoire
- Les dossiers `node_modules`, `venv`, `.git` sont exclus par défaut
- Regarde les logs dans la console

### Les résumés IA ne se génèrent pas
- Vérifie que ta clé API est correcte : `echo $ANTHROPIC_API_KEY`
- Assure-toi d'avoir des crédits sur ton compte Anthropic
- Regarde les messages d'erreur dans la console

### L'extension VSCode ne se lance pas
```bash
# Réinstalle les dépendances
cd vscode-extension
rm -rf node_modules
npm install

# Recompile
npm run compile
```

---

## 📝 Exemples de Projets à Analyser

### Tester avec un projet GitHub
```bash
# Clone un projet
git clone https://github.com/username/project.git
cd project

# Analyse-le
python /path/to/code_analyzer.py .
```

### Suggestions de projets open-source
- Flask (Python)
- FastAPI (Python)
- React (JavaScript)
- Vue.js (JavaScript)

---

## 🤝 Contribution

Ce projet est en **Phase 1**. Les contributions sont les bienvenues !

**Domaines d'amélioration :**
- Support d'autres langages (Java, Go, Rust)
- Meilleure détection des dépendances
- Optimisation des prompts IA
- Interface web
- Tests automatiques

---

## 📄 Licence

MIT - Utilise-le librement dans tes projets !

---

## 💡 Tips & Astuces

### Optimiser les coûts API
- Lance l'analyse sans IA d'abord : `analyzer = CodeAnalyzer()`
- Génère les résumés seulement pour les modules importants
- Utilise le cache pour éviter les appels répétés

### Utiliser les résultats
- Importe `dependency_graph.json` dans des outils de visualisation
- Utilise `modules_details.json` pour générer de la doc
- Parse `project_summary.txt` pour des rapports automatiques

### VSCode : Raccourcis personnalisés
Ajoute dans `keybindings.json` :
```json
{
  "key": "ctrl+alt+a",
  "command": "code-analyzer.analyzeProject"
}
```

---

## 📞 Support

**Questions ?** Ouvre une issue sur GitHub ou contacte-moi !

🎉 **Bon coding et bonne analyse !**
