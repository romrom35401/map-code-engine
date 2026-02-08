# 🚀 Guide de Démarrage Rapide

## Installation en 3 étapes

### 1️⃣ Clone ou télécharge le projet
```bash
# Ou télécharge le ZIP et extrais-le
cd code-analyzer
```

### 2️⃣ Installe les dépendances Python
```bash
# Méthode automatique (recommandé)
./quick_start.sh

# Ou méthode manuelle
pip install -r requirements.txt
```

### 3️⃣ Configure ta clé API (optionnel)
```bash
# Copie le template
cp .env.example .env

# Édite .env et ajoute ta clé API
nano .env
```

## 🎯 Utilisation Immédiate

### Analyser un projet
```bash
# Sans résumés IA (gratuit, rapide)
python code_analyzer.py /chemin/vers/projet

# Avec résumés IA (nécessite une clé API)
export ANTHROPIC_API_KEY='ta-clé'
python code_analyzer.py /chemin/vers/projet
```

### Voir les résultats
```bash
# Les résultats sont dans analysis_output/
cat analysis_output/project_summary.txt
```

## 📊 Ce que tu obtiens

✅ **dependency_graph.json** - Graphe de dépendances  
✅ **modules_details.json** - Détails complets de chaque fichier  
✅ **project_summary.txt** - Résumé lisible par un humain  

## 🎨 Extension VSCode (Optionnel)

### Installation
```bash
cd vscode-extension
npm install
npm run compile

# Lance VSCode en mode debug
code .
# Puis appuie sur F5
```

### Utilisation
1. Ouvre un projet dans VSCode
2. `Ctrl+Shift+P` → "Code Analyzer: Analyser tout le projet"
3. Profite du graphe interactif !

## 💡 Exemples Rapides

### Python - Code personnalisé
```python
from code_analyzer import CodeAnalyzer

analyzer = CodeAnalyzer(anthropic_api_key="sk-ant-...")
analyzer.analyze_directory("./mon_projet")
analyzer.generate_ai_summaries()
print(analyzer.generate_human_summary())
```

### Exemples avancés
```bash
# Lance le menu interactif
python advanced_examples.py
```

## 🆘 Besoin d'aide ?

- 📖 Lis le **README.md** complet
- 🐛 Problème ? Ouvre une issue sur GitHub
- 💬 Questions ? Contacte-moi !

## ⚡ Astuces

### Optimiser les coûts API
- Analyse d'abord sans IA pour voir la structure
- Génère les résumés seulement pour les modules importants

### Projets à tester
```bash
# Clone un projet populaire
git clone https://github.com/pallets/flask.git
python code_analyzer.py flask/

# Analyse ton propre code
python code_analyzer.py ~/mes-projets/mon-app
```

---

🎉 **C'est tout ! Tu es prêt à analyser n'importe quel projet !**
