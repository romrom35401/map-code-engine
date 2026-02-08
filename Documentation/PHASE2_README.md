# 🎨 Code Analyzer - Phase 2 : La Visualisation

**Version 2.0** - Dashboard interactif avec graphes intelligents et résumés IA

---

## 🌟 Nouveautés Phase 2

### ✨ Ce qui a changé

| Phase 1 | Phase 2 |
|---------|---------|
| Analyse en CLI | 🎨 **Dashboard web interactif** |
| Résultats JSON/TXT | 📊 **Graphe visuel D3.js** |
| Extension VSCode basique | 🚀 **Extension VSCode avancée** |
| Pas de navigation | 🔍 **Navigation interactive** |
| Résumés texte | 💡 **Panneau de détails dynamique** |

### 🎯 Fonctionnalités Principales

1. **Dashboard Web Moderne**
   - Graphe interactif des dépendances (D3.js / React Flow)
   - Interface sombre et élégante
   - Recherche en temps réel
   - Statistiques détaillées

2. **Extension VSCode Améliorée**
   - Visualisation intégrée dans l'éditeur
   - Clic sur un fichier → Ouvre le code
   - Status bar personnalisé
   - Analyse automatique (optionnel)

3. **API Backend**
   - Serveur Flask pour servir les données
   - Endpoints RESTful
   - Support de recherche
   - Analyse à la demande

---

## 🚀 Installation Rapide

### Option 1 : Dashboard Web

```bash
# 1. Clone le projet
git clone https://github.com/yourusername/code-analyzer.git
cd code-analyzer

# 2. Installe les dépendances backend
pip install flask flask-cors

# 3. Installe les dépendances frontend
cd web-dashboard
npm install

# 4. Analyse ton projet
cd ..
python code_analyzer.py /ton/projet

# 5. Lance le backend
python backend_server.py

# 6. Lance le frontend (nouveau terminal)
cd web-dashboard
npm run dev

# 7. Ouvre http://localhost:3000
```

### Option 2 : Extension VSCode (Recommandé)

```bash
# 1. Va dans l'extension
cd vscode-extension-v2

# 2. Installe les dépendances
npm install

# 3. Compile
npm run compile

# 4. Lance VSCode
code .

# 5. Appuie sur F5 pour tester
# Ou package et installe :
vsce package
code --install-extension code-analyzer-2.0.0.vsix
```

---

## 📊 Utilisation du Dashboard Web

### Lancer le Dashboard

```bash
# Terminal 1 : Backend
python backend_server.py

# Terminal 2 : Frontend
cd web-dashboard
npm run dev
```

### Interface

```
┌─────────────────────────────────────────────────────────┐
│ 📊 Sidebar          │  🕸️ Graphe           │ 📄 Détails│
│                     │                      │           │
│ Stats du projet     │   Visualisation      │ Module    │
│ - 42 fichiers       │   interactive        │ sélectionné│
│ - 87 fonctions      │   des dépendances    │           │
│                     │                      │ Résumé IA │
│ 🔍 Recherche        │   [Nodes & Edges]    │           │
│                     │                      │ Fonctions │
│ 🎨 Légende          │   Zoom, Pan          │ Classes   │
│ - Simple            │   Drag & Drop        │           │
│ - Complexe          │                      │ Code      │
│                     │                      │ Source    │
│ 🔄 Actions          │                      │           │
│ - Centrer           │                      │           │
│ - Recharger         │                      │           │
└─────────────────────────────────────────────────────────┘
```

### Interactions

**Graphe :**
- **Clic sur nœud** → Ouvre panneau détails
- **Scroll** → Zoom in/out
- **Drag** → Déplace le graphe
- **Drag nœud** → Repositionne

**Recherche :**
- Tape le nom d'un fichier
- Les nœuds correspondants sont mis en évidence
- Les autres s'estompent

**Panneau Détails :**
- Résumé IA du module
- Nombre de fonctions/classes
- Liste des fonctions
- Liste des classes
- Code source (si disponible)

---

## 🔌 Utilisation Extension VSCode

### Commandes Disponibles

Appuie sur `Ctrl+Shift+P` puis :

1. **🚀 Code Analyzer: Analyser et Visualiser le Projet**
   - Analyse complète + visualisation immédiate
   - Résumés IA générés
   - Graphe interactif

2. **Code Analyzer: Analyser le Projet**
   - Analyse sans ouvrir la visualisation
   - Résultats sauvegardés

3. **Code Analyzer: Ouvrir la Visualisation**
   - Ouvre le graphe sans réanalyser
   - Utilise les données existantes

4. **Code Analyzer: Analyser le Fichier Actuel**
   - Analyse rapide du fichier ouvert
   - Affiche les détails

### Status Bar

Clique sur "$(graph) Code Analyzer" dans la barre de statut pour analyser rapidement.

### Raccourcis Personnalisés

Ajoute dans `keybindings.json` :

```json
[
  {
    "key": "ctrl+alt+a",
    "command": "code-analyzer.analyzeAndVisualize"
  },
  {
    "key": "ctrl+alt+f",
    "command": "code-analyzer.analyzeCurrentFile"
  }
]
```

---

## 🎨 Personnalisation

### Couleurs des Nœuds

Dans `App.jsx` ou `extension.ts`, modifie `getNodeColor()` :

```javascript
function getNodeColor(node) {
  const complexity = node.functionsCount + node.classesCount;
  
  // Personnalise les seuils
  if (complexity > 30) return '#ff0000';  // Rouge
  if (complexity > 15) return '#ff8800';  // Orange
  if (complexity > 5) return '#0088ff';   // Bleu
  return '#00ff88';                        // Vert
}
```

### Force Layout

Modifie la simulation D3.js :

```javascript
const simulation = d3.forceSimulation(graphData.nodes)
  .force('link', d3.forceLink(graphData.edges)
    .distance(150))  // Distance entre nœuds
  .force('charge', d3.forceManyBody()
    .strength(-400))  // Force de répulsion
  .force('center', d3.forceCenter(width / 2, height / 2));
```

### Thème

Modifie les variables CSS dans `App.css` :

```css
:root {
  --primary: #60a5fa;      /* Couleur primaire */
  --background: #0f172a;   /* Fond */
  --surface: #1e293b;      /* Surfaces */
  --text: #e2e8f0;         /* Texte */
}
```

---

## 🏗️ Architecture Phase 2

```
┌─────────────────────────────────────────────────────────┐
│                    ARCHITECTURE                         │
└─────────────────────────────────────────────────────────┘

Utilisateur
    │
    ├─── Dashboard Web (React)
    │       │
    │       ├─ React Flow / D3.js (graphe)
    │       ├─ Panneau détails
    │       └─ API calls → Backend
    │
    ├─── Extension VSCode
    │       │
    │       ├─ WebView (graphe D3.js)
    │       ├─ Commands
    │       └─ TypeScript Analyzer
    │
    └─── Backend API (Flask)
            │
            ├─ GET /api/dependency_graph
            ├─ GET /api/modules_details
            ├─ GET /api/stats
            ├─ GET /api/search
            └─ POST /api/analyze

Code Analyzer (Phase 1)
    │
    ├─ AST Analysis
    ├─ AI Summaries
    └─ JSON Output
           │
           └─→ analysis_output/
                ├─ dependency_graph.json
                ├─ modules_details.json
                └─ project_summary.txt
```

---

## 📦 Structure du Projet

```
code-analyzer/
│
├── 🐍 PHASE 1 (CLI)
│   ├── code_analyzer.py
│   ├── example_usage.py
│   └── advanced_examples.py
│
├── 🎨 PHASE 2 (WEB)
│   ├── web-dashboard/
│   │   ├── src/
│   │   │   ├── App.jsx          ← Composant principal
│   │   │   ├── App.css          ← Styles
│   │   │   ├── main.jsx
│   │   │   └── index.css
│   │   ├── package.json
│   │   ├── vite.config.js
│   │   └── index.html
│   │
│   ├── backend_server.py         ← API Flask
│   │
│   └── vscode-extension-v2/
│       ├── src/
│       │   ├── extension.ts      ← Extension améliorée
│       │   └── typescript_analyzer.ts
│       ├── package.json
│       └── MARKETPLACE_GUIDE.md  ← Guide publication
│
└── 📚 DOCUMENTATION
    ├── README.md
    ├── PHASE2_README.md          ← Ce fichier
    └── ...
```

---

## 🚀 Déploiement

### Dashboard Web (Production)

```bash
# 1. Build le frontend
cd web-dashboard
npm run build

# 2. Le backend sert les fichiers statiques
# Édite backend_server.py pour pointer vers ./web-dashboard/dist

# 3. Lance le serveur
python backend_server.py

# Accessible sur http://localhost:5000
```

### Extension VSCode (Marketplace)

Suis le guide complet dans `MARKETPLACE_GUIDE.md` :

```bash
cd vscode-extension-v2
vsce package
vsce publish
```

### Docker (Todo)

```dockerfile
# À venir : Image Docker complète
# Backend + Frontend + Analyzer
```

---

## 🎯 Roadmap Phase 2

### ✅ Fait

- [x] Dashboard web interactif
- [x] Graphe D3.js / React Flow
- [x] Extension VSCode améliorée
- [x] API Backend Flask
- [x] Recherche en temps réel
- [x] Panneau de détails
- [x] Guide publication Marketplace

### 🚧 En Cours

- [ ] Tests unitaires frontend
- [ ] Tests E2E extension
- [ ] Documentation API complète
- [ ] Vidéo démo

### 📋 À Venir (Phase 3)

- [ ] Détection code mort
- [ ] Suggestions refactoring
- [ ] Analyse de complexité
- [ ] Génération de tests
- [ ] Export en diagrammes (Mermaid, PlantUML)
- [ ] Mode collaboration
- [ ] Historique des analyses

---

## 🐛 Troubleshooting

### Dashboard ne charge pas les données

**Problème** : Erreur 404 sur `/api/dependency_graph.json`

**Solution** :
```bash
# 1. Vérifie que l'analyse existe
ls analysis_output/

# 2. Lance l'analyse
python code_analyzer.py .

# 3. Redémarre le backend
python backend_server.py
```

### Extension VSCode ne s'active pas

**Problème** : Commandes introuvables

**Solution** :
```bash
cd vscode-extension-v2
rm -rf out node_modules
npm install
npm run compile
```

### Graphe ne s'affiche pas

**Problème** : WebView vide

**Solution** :
- Ouvre la console développeur VSCode (`Ctrl+Shift+I`)
- Regarde les erreurs JavaScript
- Vérifie que les données JSON sont valides

---

## 💡 Conseils d'Utilisation

### Performance

**Grands projets (>200 fichiers) :**
- Désactive les résumés IA pour la première analyse
- Utilise le mode "analyse simple"
- Exclus les dossiers inutiles

**Dashboard Web :**
- Utilise le zoom pour naviguer
- La recherche filtre instantanément
- Clique sur "Centrer" pour réinitialiser

### Workflow Recommandé

1. **Première découverte d'un projet :**
   ```bash
   python code_analyzer.py /nouveau/projet
   code /nouveau/projet
   # Ctrl+Shift+P → Code Analyzer: Ouvrir Visualisation
   ```

2. **Développement quotidien :**
   - Status bar toujours visible
   - Analyse rapide du fichier actuel
   - Visualisation à la demande

3. **Revue de code :**
   - Ouvre le dashboard web
   - Explore le graphe interactif
   - Vérifie les dépendances circulaires

---

## 📞 Support & Contribution

**Issues :** https://github.com/yourusername/code-analyzer/issues  
**Discussions :** https://github.com/yourusername/code-analyzer/discussions  
**Contribuer :** Voir `CONTRIBUTING.md`

---

## 🎉 Prochaines Étapes

1. ✅ **Installe l'extension** ou **lance le dashboard**
2. 🚀 **Analyse ton premier projet**
3. 📊 **Explore le graphe interactif**
4. 💡 **Utilise les résumés IA** pour comprendre rapidement
5. 🌟 **Partage ton expérience** !

---

**🎨 Phase 2 complète - Let's make code beautiful!** 🚀

*Code Analyzer - Rendre le code compréhensible visuellement*
