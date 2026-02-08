# 🚀 Guide d'Installation & Déploiement

Ce guide couvre toutes les façons d'installer et utiliser Code Analyzer.

---

## 📦 Installation Rapide

### Prérequis

- **Python 3.8+** (pour l'analyseur Python)
- **Node.js 16+** (pour l'extension VSCode)
- **Clé API Anthropic** (optionnel, pour les résumés IA)

### Vérifier les prérequis

```bash
# Vérifier Python
python3 --version  # Doit être >= 3.8

# Vérifier Node.js (si tu veux l'extension VSCode)
node --version     # Doit être >= 16
npm --version
```

---

## 🐍 Installation Python

### Méthode 1 : pip (recommandé)

```bash
# 1. Clone ou télécharge le projet
git clone https://github.com/username/code-analyzer.git
cd code-analyzer

# 2. Installe les dépendances
pip install -r requirements.txt

# 3. Teste
python code_analyzer.py --help
```

### Méthode 2 : Environnement virtuel (isolé)

```bash
# 1. Crée un environnement virtuel
python3 -m venv venv

# 2. Active-le
source venv/bin/activate  # Linux/Mac
# ou
venv\Scripts\activate     # Windows

# 3. Installe les dépendances
pip install -r requirements.txt

# 4. Utilise normalement
python code_analyzer.py ./mon_projet
```

### Méthode 3 : Script automatique

```bash
chmod +x quick_start.sh
./quick_start.sh
```

---

## 💻 Installation Extension VSCode

### Méthode 1 : Développement (test)

```bash
# 1. Va dans le dossier
cd vscode-extension

# 2. Installe les dépendances
npm install

# 3. Compile le TypeScript
npm run compile

# 4. Ouvre VSCode
code .

# 5. Lance en mode debug
# Appuie sur F5 dans VSCode
```

### Méthode 2 : Installation locale (permanent)

```bash
# 1. Compile le package
cd vscode-extension
npm run package

# 2. Installe l'extension
code --install-extension code-analyzer-1.0.0.vsix

# 3. Redémarre VSCode
```

### Méthode 3 : Marketplace VSCode (futur)

```bash
# Quand publié sur le marketplace
code --install-extension publisher.code-analyzer
```

---

## 🔑 Configuration de l'API

### Obtenir une clé API Anthropic

1. Va sur https://console.anthropic.com/
2. Crée un compte (gratuit)
3. Va dans **Settings → API Keys**
4. Clique sur **Create Key**
5. Copie la clé (format: `sk-ant-...`)

### Configurer la clé

#### Option 1 : Variable d'environnement (recommandé)

```bash
# Linux/Mac
export ANTHROPIC_API_KEY='sk-ant-api03-...'

# Windows (PowerShell)
$env:ANTHROPIC_API_KEY='sk-ant-api03-...'

# Windows (CMD)
set ANTHROPIC_API_KEY=sk-ant-api03-...

# Permanent (Linux/Mac - ajoute à ~/.bashrc ou ~/.zshrc)
echo 'export ANTHROPIC_API_KEY="sk-ant-..."' >> ~/.bashrc
source ~/.bashrc
```

#### Option 2 : Fichier .env

```bash
# 1. Copie le template
cp .env.example .env

# 2. Édite le fichier
nano .env

# 3. Ajoute ta clé
ANTHROPIC_API_KEY=sk-ant-api03-...

# 4. Charge le fichier (si besoin)
source .env
```

#### Option 3 : VSCode Settings (pour l'extension)

1. Ouvre VSCode
2. `Ctrl+,` (Settings)
3. Cherche "Code Analyzer"
4. Entre ta clé dans le champ "Anthropic API Key"

---

## 🌍 Déploiement

### Déploiement sur un serveur

#### Scénario 1 : Analyse automatique de repos Git

```bash
# 1. Clone le projet sur le serveur
git clone https://github.com/username/code-analyzer.git
cd code-analyzer

# 2. Installe les dépendances
pip install -r requirements.txt

# 3. Crée un script d'analyse
cat > analyze_repos.sh << 'EOF'
#!/bin/bash
for repo in /path/to/repos/*; do
    echo "Analyse de $repo..."
    python code_analyzer.py "$repo"
done
EOF

chmod +x analyze_repos.sh

# 4. Configure un cron job (quotidien)
crontab -e
# Ajoute :
# 0 2 * * * /path/to/code-analyzer/analyze_repos.sh
```

#### Scénario 2 : API REST (Flask)

```python
# server.py
from flask import Flask, request, jsonify
from code_analyzer import CodeAnalyzer
import tempfile
import os

app = Flask(__name__)

@app.route('/analyze', methods=['POST'])
def analyze():
    # Reçoit le code
    code = request.json.get('code')
    
    # Crée un fichier temporaire
    with tempfile.NamedTemporaryFile(mode='w', suffix='.py', delete=False) as f:
        f.write(code)
        temp_path = f.name
    
    try:
        # Analyse
        analyzer = CodeAnalyzer(anthropic_api_key=os.getenv('ANTHROPIC_API_KEY'))
        module_info = analyzer.analyze_file(temp_path)
        
        return jsonify({
            'functions': [f.name for f in module_info.functions],
            'classes': [c.name for c in module_info.classes]
        })
    finally:
        os.remove(temp_path)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
```

```bash
# Lance le serveur
pip install flask
python server.py
```

#### Scénario 3 : Docker

```dockerfile
# Dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

ENV ANTHROPIC_API_KEY=""

CMD ["python", "code_analyzer.py", "/data"]
```

```bash
# Build
docker build -t code-analyzer .

# Run
docker run -v /path/to/project:/data \
           -e ANTHROPIC_API_KEY='sk-ant-...' \
           code-analyzer
```

---

## 🔧 Configuration Avancée

### Personnaliser les exclusions

```python
# Dans ton code Python
analyzer = CodeAnalyzer()
analyzer.analyze_directory(
    "./projet",
    exclude_dirs={'venv', 'node_modules', 'build', 'custom_dir'}
)
```

### Utiliser un autre modèle Claude

```python
# Modifier dans code_analyzer.py, ligne ~140
message = self.client.messages.create(
    model="claude-haiku-4-20251001",  # Moins cher
    # ou
    model="claude-opus-4-5-20251101",   # Plus puissant
    max_tokens=150,
    messages=[...]
)
```

### Changer le format de sortie

```python
# Exemple : Export en YAML
import yaml

analyzer = CodeAnalyzer()
analyzer.analyze_directory("./projet")

graph = analyzer.build_dependency_graph()

with open('graph.yaml', 'w') as f:
    yaml.dump(graph, f)
```

---

## 📊 Intégrations

### CI/CD (GitHub Actions)

```yaml
# .github/workflows/analyze.yml
name: Code Analysis

on: [push]

jobs:
  analyze:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Set up Python
        uses: actions/setup-python@v2
        with:
          python-version: '3.11'
      
      - name: Install dependencies
        run: |
          pip install -r requirements.txt
      
      - name: Analyze code
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
        run: |
          python code_analyzer.py .
      
      - name: Upload results
        uses: actions/upload-artifact@v2
        with:
          name: analysis-results
          path: analysis_output/
```

### Pre-commit Hook

```bash
# .git/hooks/pre-commit
#!/bin/bash

echo "🔍 Analyse du code avant commit..."
python code_analyzer.py .

if [ $? -ne 0 ]; then
    echo "❌ L'analyse a échoué. Commit annulé."
    exit 1
fi

echo "✅ Analyse OK !"
```

---

## 🐛 Dépannage

### Problème : "ModuleNotFoundError: No module named 'anthropic'"

**Solution :**
```bash
pip install anthropic --break-system-packages
# ou
pip install anthropic --user
```

### Problème : "API key is invalid"

**Solutions :**
1. Vérifie que ta clé commence par `sk-ant-`
2. Va sur https://console.anthropic.com/ et régénère une clé
3. Vérifie que la clé est bien exportée : `echo $ANTHROPIC_API_KEY`

### Problème : Extension VSCode ne se lance pas

**Solutions :**
```bash
cd vscode-extension
rm -rf node_modules out
npm install
npm run compile
```

### Problème : "Permission denied" sur Linux/Mac

**Solution :**
```bash
chmod +x quick_start.sh
chmod +x code_analyzer.py
```

### Problème : Analyse très lente

**Solutions :**
1. Désactive les résumés IA : `analyzer = CodeAnalyzer()` (sans clé)
2. Exclus plus de dossiers
3. Analyse seulement certains fichiers

---

## 📈 Performance

### Temps d'analyse estimés

| Taille du projet | Sans IA | Avec IA |
|------------------|---------|---------|
| Petit (< 10 fichiers) | < 1s | ~10s |
| Moyen (10-50 fichiers) | ~5s | ~1min |
| Grand (50-200 fichiers) | ~30s | ~5min |
| Très grand (200+ fichiers) | ~2min | ~15min |

### Optimisations

```python
# 1. Analyse par lots
important_files = [f for f in files if len(f) < 1000 lines]
analyzer.analyze_files(important_files)

# 2. Cache des résumés
# Sauvegarde les résumés dans un fichier et réutilise-les

# 3. Parallélisation (futur)
# Analyse plusieurs fichiers en parallèle
```

---

## ✅ Checklist d'Installation

- [ ] Python 3.8+ installé
- [ ] Dependencies installées (`pip install -r requirements.txt`)
- [ ] Clé API configurée (si résumés IA souhaités)
- [ ] Test réussi (`python code_analyzer.py .`)
- [ ] Extension VSCode compilée (si utilisée)
- [ ] Résultats générés dans `analysis_output/`

---

**🎉 Installation terminée ! Tu es prêt à analyser tes projets !**

Pour plus d'aide, consulte le [README.md](README.md) ou le [QUICKSTART.md](QUICKSTART.md).
