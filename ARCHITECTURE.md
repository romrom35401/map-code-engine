# 🏗️ Architecture de Code Analyzer

## 📊 Vue d'Ensemble

```
┌─────────────────────────────────────────────────────────────────┐
│                      CODE ANALYZER                               │
│                    Phase 1 : Le Moteur                           │
└─────────────────────────────────────────────────────────────────┘

                    Projet à analyser
                           │
                           ↓
        ┌──────────────────┴──────────────────┐
        │                                      │
        ↓                                      ↓
   🐍 Python                              📘 TypeScript/JS
   Analyseur                              Analyseur
        │                                      │
        │                                      │
        ↓                                      ↓
   AST Parser                            TS Compiler API
   (ast module)                          (typescript)
        │                                      │
        └──────────────┬───────────────────────┘
                       │
                       ↓
              📝 Extraction Structurée
              ┌─────────────────────┐
              │ • Fonctions         │
              │ • Classes           │
              │ • Imports           │
              │ • Appels            │
              │ • Décorateurs       │
              └─────────────────────┘
                       │
                       ↓
              🤖 Résumés IA (optionnel)
              ┌─────────────────────┐
              │  Claude API         │
              │  (Anthropic)        │
              └─────────────────────┘
                       │
                       ↓
              📊 Génération de Résultats
              ┌─────────────────────┐
              │ • JSON (graphe)     │
              │ • JSON (détails)    │
              │ • TXT (résumé)      │
              └─────────────────────┘
                       │
                       ↓
              ┌───────┴────────┐
              │                 │
              ↓                 ↓
         💻 CLI            🔌 VSCode Extension
         (Terminal)        (Interface graphique)
```

---

## 🔄 Flux de Données Détaillé

### 1. Phase d'Entrée

```
Projet
  │
  ├─ file1.py
  ├─ file2.py
  ├─ file3.ts
  └─ ...
       │
       ↓
   Scanner de fichiers
   (récursif avec exclusions)
       │
       ↓
   Liste de fichiers
   [file1.py, file2.py, ...]
```

### 2. Phase d'Analyse (AST)

```
Pour chaque fichier :

   Fichier source
        │
        ↓
   Lecture du code
        │
        ↓
   Parsing AST
   ┌────────────────────┐
   │  🌳 Arbre AST      │
   │                    │
   │  FunctionDef       │
   │    ├─ name         │
   │    ├─ args         │
   │    └─ body         │
   │       ├─ Call      │
   │       └─ ...       │
   └────────────────────┘
        │
        ↓
   Visiteur AST
   (traverse l'arbre)
        │
        ↓
   Extraction
   ┌────────────────────┐
   │ ModuleInfo         │
   │  ├─ functions[]    │
   │  ├─ classes[]      │
   │  ├─ imports[]      │
   │  └─ ...            │
   └────────────────────┘
```

### 3. Phase IA (optionnelle)

```
ModuleInfo
    │
    ↓
Construction du contexte
    │
    ├─ "Imports: os, json, ..."
    ├─ "Classes: User, Auth, ..."
    └─ "Fonctions: login, logout, ..."
    │
    ↓
Appel API Claude
    │
    ├─ Modèle: claude-sonnet-4
    ├─ Prompt: "Résume en 1 phrase..."
    └─ Max tokens: 150
    │
    ↓
Résumé IA
"Gère l'authentification OAuth2"
    │
    ↓
Ajout au ModuleInfo
```

### 4. Phase de Synthèse

```
Collection de ModuleInfo
    │
    ↓
Builder de Graphe
    │
    ├─ Créer les nœuds (fichiers)
    │
    └─ Créer les arêtes (imports)
        │
        ↓
    Graphe JSON
    {
      "nodes": [...],
      "edges": [...]
    }
```

### 5. Phase de Sortie

```
Résultats
    │
    ├─ dependency_graph.json
    │   └─ Pour visualisation
    │
    ├─ modules_details.json
    │   └─ Détails complets
    │
    └─ project_summary.txt
        └─ Résumé humain
```

---

## 🏛️ Architecture des Classes

### Python (`code_analyzer.py`)

```
CodeAnalyzer
├─ __init__(api_key)
├─ analyze_file(path) → ModuleInfo
├─ analyze_directory(path)
├─ generate_ai_summaries()
├─ build_dependency_graph() → Dict
├─ generate_human_summary() → str
└─ save_results(output_dir)

ASTAnalyzer (ast.NodeVisitor)
├─ visit_Import(node)
├─ visit_FunctionDef(node)
├─ visit_ClassDef(node)
└─ visit_Assign(node)

ModuleInfo (dataclass)
├─ file_path: str
├─ imports: List[str]
├─ functions: List[FunctionInfo]
├─ classes: List[ClassInfo]
└─ ai_summary: Optional[str]

FunctionInfo (dataclass)
├─ name: str
├─ line_number: int
├─ calls: List[str]
├─ decorators: List[str]
└─ parameters: List[str]
```

### TypeScript (`typescript_analyzer.ts`)

```
TypeScriptAnalyzer
├─ constructor(apiKey)
├─ analyzeFile(path) → ModuleInfo
├─ analyzeDirectory(path)
├─ visitNode(node, moduleInfo)
├─ extractFunctionInfo(node) → FunctionInfo
├─ extractClassInfo(node) → ClassInfo
├─ generateAISummaries()
├─ buildDependencyGraph() → Graph
└─ saveResults(outputDir)
```

### Extension VSCode (`extension.ts`)

```
Extension
├─ activate(context)
│   ├─ registerCommand('analyzeProject')
│   ├─ registerCommand('analyzeCurrentFile')
│   └─ registerCommand('showDependencyGraph')
│
├─ analyzeProject()
├─ analyzeCurrentFile()
└─ showDependencyGraph()
    └─ WebView Panel (graphe interactif)
```

---

## 🔌 Intégrations

### API Claude (Anthropic)

```
Code Analyzer
      │
      ↓
   API Request
   ┌──────────────────┐
   │ POST /v1/messages│
   │                  │
   │ {                │
   │   model: "..."   │
   │   messages: [...] │
   │   max_tokens: 150│
   │ }                │
   └──────────────────┘
      │
      ↓
   Claude API
      │
      ↓
   Résumé IA
   "Gère l'authentification..."
```

### Extension VSCode

```
VSCode
   │
   ↓
Command Palette
   │
   ↓
Extension.ts
   │
   ├─ Commande: Analyser Projet
   │      ↓
   │   TypeScriptAnalyzer
   │      ↓
   │   Résultats JSON
   │      ↓
   │   WebView (graphe)
   │
   └─ Commande: Fichier Actuel
          ↓
       Analyse rapide
          ↓
       Document Markdown
```

---

## 📦 Dépendances

### Python

```
anthropic      → API Claude
    └─ httpx   → HTTP client
    └─ pydantic → Validation
```

### TypeScript

```
typescript          → Compiler API
@anthropic-ai/sdk   → API Claude
@types/vscode       → Types VSCode
@types/node         → Types Node.js
```

---

## 🔄 États et Transitions

```
État Initial
    │
    ↓
[Configuration]
    │ (clé API, chemins, exclusions)
    ↓
[Scanning]
    │ (parcours des fichiers)
    ↓
[Parsing]
    │ (analyse AST)
    ↓
[Extraction]
    │ (ModuleInfo créé)
    ↓
[IA - optionnel]
    │ (résumés générés)
    ↓
[Agrégation]
    │ (graphe construit)
    ↓
[Sauvegarde]
    │ (fichiers JSON/TXT)
    ↓
État Final
```

---

## 🎯 Points d'Extension

### Nouveaux Langages

```python
class JavaAnalyzer(BaseAnalyzer):
    def analyze_file(self, path):
        # Parse Java avec ANTLR
        # Extrait classes/méthodes
        return ModuleInfo(...)
```

### Nouveaux Formats de Sortie

```python
def export_to_mermaid(graph):
    """Export le graphe en Mermaid"""
    mermaid = "graph TD\n"
    for edge in graph['edges']:
        mermaid += f"  {edge['from']} --> {edge['to']}\n"
    return mermaid
```

### Analyses Personnalisées

```python
def detect_circular_dependencies(graph):
    """Détecte les cycles dans le graphe"""
    # Algorithme de détection de cycles
    pass
```

---

## 🔐 Sécurité

### Données Sensibles

```
Code source → Analyseur local → Résumé → API Claude
                                   ↑
                            Seulement contexte minimal
                            (imports, noms de fonctions)
```

- ❌ Le code complet n'est **jamais** envoyé à l'API
- ✅ Seuls les métadonnées (imports, noms) sont partagées
- ✅ L'analyse AST est locale
- ✅ La clé API est stockée en local

---

## 📊 Métriques

### Complexité

```
O(n) : Nombre de fichiers
    ↓
O(m) : Nombre de nœuds AST par fichier
    ↓
O(k) : Appels API (si IA activée)
```

### Mémoire

```
ModuleInfo par fichier : ~1-5 KB
Graphe complet : ~100 KB - 1 MB
Cache API : ~10 KB par résumé
```

---

**🏗️ Architecture modulaire et extensible pour la Phase 1 !**
