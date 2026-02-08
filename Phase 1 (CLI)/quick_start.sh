#!/bin/bash

# 🚀 Script de démarrage rapide - Code Analyzer

echo "🚀 Code Analyzer - Installation et Configuration"
echo "=================================================="
echo ""

# Vérifier si Python est installé
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 n'est pas installé. Installe-le d'abord :"
    echo "   https://www.python.org/downloads/"
    exit 1
fi

echo "✅ Python 3 détecté : $(python3 --version)"

# Installer les dépendances Python
echo ""
echo "📦 Installation des dépendances Python..."
pip3 install -r requirements.txt

if [ $? -ne 0 ]; then
    echo "❌ Erreur lors de l'installation des dépendances"
    exit 1
fi

echo "✅ Dépendances Python installées"

# Configurer la clé API
echo ""
echo "🔑 Configuration de la clé API Anthropic"
echo ""

if [ -f .env ]; then
    echo "⚠️  Fichier .env existant détecté."
    read -p "Veux-tu le reconfigurer ? (o/N) : " reconfigure
    if [[ ! $reconfigure =~ ^[Oo]$ ]]; then
        echo "Configuration conservée."
    else
        rm .env
    fi
fi

if [ ! -f .env ]; then
    echo "Tu peux obtenir une clé API sur : https://console.anthropic.com/"
    echo ""
    read -p "Veux-tu configurer ta clé API maintenant ? (O/n) : " configure
    
    if [[ ! $configure =~ ^[Nn]$ ]]; then
        read -sp "Entre ta clé API Anthropic (sk-ant-...) : " api_key
        echo ""
        echo "ANTHROPIC_API_KEY=$api_key" > .env
        echo "✅ Clé API sauvegardée dans .env"
    else
        cp .env.example .env
        echo "⚠️  Clé API non configurée. Édite le fichier .env manuellement."
    fi
fi

# Test rapide
echo ""
echo "🧪 Test de l'installation..."

# Créer un fichier de test simple
cat > test_sample.py << 'EOF'
def hello_world():
    """Fonction de test"""
    print("Hello, World!")

class TestClass:
    def __init__(self):
        self.name = "Test"
    
    def greet(self):
        hello_world()
        return f"Hello from {self.name}"
EOF

echo "📄 Fichier de test créé : test_sample.py"
echo ""
echo "🔍 Lancement de l'analyse de test..."

python3 code_analyzer.py . 2>&1 | head -20

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Installation réussie !"
    echo ""
    echo "📚 Prochaines étapes :"
    echo "  1. Analyse ton projet : python3 code_analyzer.py /chemin/vers/projet"
    echo "  2. Consulte le README.md pour plus d'infos"
    echo "  3. Les résultats seront dans analysis_output/"
else
    echo ""
    echo "⚠️  Des erreurs sont survenues. Vérifie les logs ci-dessus."
fi

# Nettoyer
rm -f test_sample.py

echo ""
echo "🎉 Bon coding !"
